#include <stdio.h>

int main() {
    unsigned char cipher = 0x4D;
    cipher++;
    cipher--;
    printf("%02X\n", cipher);
    return 0;
}