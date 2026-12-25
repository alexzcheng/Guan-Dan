"""Pack trained weights as 16-bit numbers: python3 export.py weights.bin brain.bin"""
import sys
from array import array
H1, H2, INPUTS = 128, 64, 439
w = array("f", open(sys.argv[1], "rb").read())
out, at = b"", 0
for n in (INPUTS * H1, H1, H2 * H1, H2, H2, 1):
    block = w[at:at + n]
    at += n
    scale = max(map(abs, block)) / 32767 or 1.0
    out += array("f", [scale]).tobytes() + array("h", [round(x / scale) for x in block]).tobytes()
assert at == len(w)
open(sys.argv[2], "wb").write(out)
