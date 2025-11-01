# Complete Payload Encryption & Loader Generation Guide

## Overview
Complete workflow for encrypting any file type and generating ready-to-compile loader stubs.

## Supported File Types
- **Executables**: `.dll`, `.exe`, `.so`, `.dylib`
- **Scripts**: `.ps1`, `.py`, `.js`, `.sh`, `.bat`
- **Documents**: `.docx`, `.pdf`, `.xlsx`, `.pptx`
- **Archives**: `.zip`, `.rar`, `.7z`, `.tar.gz`
- **Media**: `.jpg`, `.png`, `.mp4`, `.mp3`
- **Any binary file**

## Encryption Algorithms
- **Camellia-256-CBC**: High security, government-grade
- **AES-256-CBC**: Industry standard, fast
- **ChaCha20**: Modern stream cipher, mobile-optimized

## Output Languages
- **C**: Static arrays with VirtualAlloc execution
- **C++**: Vector-based with modern syntax
- **Assembly (NASM)**: Direct memory manipulation
- **Java**: Byte arrays (requires JNI for execution)

## Usage Examples

### Basic Encryption
```powershell
# Encrypt DLL and emit C stub
.\Encrypt-PolymorphicLoader.ps1 -InputFile beacon.dll -Algorithm camellia -Language c -OutputFile loader.c

# Encrypt PowerShell script and emit NASM stub
.\Encrypt-PolymorphicLoader.ps1 -InputFile evil.ps1 -Algorithm aes -Language asm

# Encrypt Word doc and emit Java stub to console
.\Encrypt-PolymorphicLoader.ps1 -InputFile report.docx -Algorithm chacha -Language java
```

### Advanced Usage
```powershell
# Large payload with custom output
.\Encrypt-PolymorphicLoader.ps1 -InputFile payload.exe -Algorithm aes -Language cpp -OutputFile stub.cpp

# Binary path processing
.\binary_path_handler.ps1 -binaryPath "C:\payload.bin" -outputFormat c

# Multiple file processing
Get-ChildItem *.dll | ForEach-Object { 
    .\Encrypt-PolymorphicLoader.ps1 -InputFile $_.Name -Algorithm camellia -Language c -OutputFile "$($_.BaseName)_loader.c"
}
```

## Key Features

### 1. Strong Encryption
- Uses OpenSSL CLI for proven cryptographic implementations
- Random key/IV generation for each encryption
- 5GB payload support with polymorphic XOR layer

### 2. Polymorphic Protection
- Evolving XOR key: `evo = (evo + i) ^ (evo >> 3)`
- Anti-analysis stub erasure
- Position-independent code generation

### 3. Ready-to-Compile Output
- No dependencies on attacker machine (except PowerShell + OpenSSL)
- Complete loader stubs with memory allocation
- Proper error handling and cleanup

### 4. Cross-Platform Support
- Windows PE files
- Linux ELF binaries
- macOS Mach-O files
- Universal binary formats

## Compilation Instructions

### C Loader
```bash
gcc -o loader loader.c -lkernel32
```

### C++ Loader
```bash
g++ -std=c++17 -o loader stub.cpp
```

### Assembly Loader
```bash
nasm -f win64 loader.asm -o loader.obj
ld -o loader.exe loader.obj
```

### Java Loader
```bash
javac Loader.java
java Loader
```

## Security Considerations

### Evasion Features
- No hardcoded strings or signatures
- Dynamic memory allocation
- Encrypted payload storage
- Polymorphic decryption routine

### Anti-Analysis
- Stub self-modification
- Memory protection changes
- Execution flow obfuscation
- Random padding injection

## File Structure
```
payload_components/
├── Encrypt-PolymorphicLoader.ps1    # Main encryption script
├── binary_path_handler.ps1          # Binary file processor
├── array_renderers.ps1              # Byte array formatters
├── c_stub.c                         # C template
├── cpp_stub.cpp                     # C++ template
├── java_stub.java                   # Java template
├── asm_stub.asm                     # Basic ASM template
├── polymorphic_asm_stub.asm         # Advanced ASM with decryption
└── usage_examples.ps1               # Command examples
```

## Troubleshooting

### Common Issues
1. **OpenSSL not found**: Add OpenSSL to PATH or specify full path
2. **Large file timeout**: Increase PowerShell execution timeout
3. **Memory allocation fails**: Reduce payload size or use file mapping
4. **Compilation errors**: Check compiler flags and library paths

### Performance Optimization
- Use ChaCha20 for speed
- Enable compiler optimizations (-O2, -O3)
- Consider memory-mapped files for large payloads
- Implement lazy loading for multi-stage payloads

## Integration Examples

### With Build Systems
```powershell
# CMake integration
.\Encrypt-PolymorphicLoader.ps1 -InputFile payload.dll -Language cpp -OutputFile src/encrypted_payload.cpp

# Makefile integration
make encrypt PAYLOAD=beacon.dll LANG=c OUTPUT=loader.c
```

### With CI/CD
```yaml
# GitHub Actions example
- name: Encrypt Payload
  run: |
    .\Encrypt-PolymorphicLoader.ps1 -InputFile ${{ matrix.payload }} -Algorithm aes -Language c -OutputFile loader_${{ matrix.arch }}.c
```

This complete workflow provides enterprise-grade payload encryption and loader generation with minimal dependencies and maximum flexibility.