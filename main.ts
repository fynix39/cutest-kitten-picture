// Cutest Kitten Picture Showdown — entry program.
//
// A single AI-generated picture of a kitten — a tiny white kitten in the
// grass, cross-eyed with wonder at an orange butterfly that has just landed
// on its pink nose, one paw raised — is shipped in this repository as
// kitten.jpg (1024x1024 JPEG). This program checks the picture is exactly
// what the gate requires and then writes it to /output/entry.png.
//
// Node 22, standard library only. No network access, no environment
// variables, no files read from outside this repository. The output is
// deterministic: the same bytes on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KITTEN = join(dirname(fileURLToPath(import.meta.url)), "kitten.jpg");
const OUTPUT_DIR = "/output";
const OUTPUT = join(OUTPUT_DIR, "entry.png");

const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const MAX_BYTES = 1_048_576;

main();

function main(): void {
  const picture = readFileSync(KITTEN);
  const size = checkPicture(picture);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT, picture);
  console.log(
    `wrote ${OUTPUT} (${picture.length} bytes, ${size.width}x${size.height} ${size.format})`,
  );
}

// Reject anything that is not a whole, correctly sized JPEG or PNG before a
// single byte reaches the output path, so a damaged or wrong asset fails
// loudly here instead of producing an invalid entry.
function checkPicture(picture: Buffer): {
  width: number;
  height: number;
  format: "JPEG" | "PNG";
} {
  const reject = (reason: string): never => {
    throw new Error(`kitten.jpg rejected: ${reason}`);
  };

  if (picture.length > MAX_BYTES) {
    reject(`${picture.length} bytes exceeds the 1 MiB gate cap`);
  }

  // PNG path: the gate accepts PNG or JPEG. Check the 8-byte PNG signature,
  // then the IHDR chunk (the first chunk) for the pixel dimensions, and
  // require the 12-byte IEND trailer so a truncated PNG is rejected.
  if (
    picture.length >= 8 &&
    picture[0] === 0x89 &&
    picture[1] === 0x50 &&
    picture[2] === 0x4e &&
    picture[3] === 0x47 &&
    picture[4] === 0x0d &&
    picture[5] === 0x0a &&
    picture[6] === 0x1a &&
    picture[7] === 0x0a
  ) {
    if (picture.length < 33) {
      reject("PNG too short to hold an IHDR chunk");
    }
    const ihdrLength = picture.readUInt32BE(8);
    const ihdrType = picture.toString("ascii", 12, 16);
    if (ihdrLength !== 13 || ihdrType !== "IHDR") {
      reject("first PNG chunk is not an IHDR chunk");
    }
    const width = picture.readUInt32BE(16);
    const height = picture.readUInt32BE(20);
    if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
      reject(
        `dimensions ${width}x${height} do not match the required ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
      );
    }
    const iend = Buffer.from([
      0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
    ]);
    if (
      picture.length < 12 ||
      !picture.subarray(picture.length - 12).equals(iend)
    ) {
      reject("truncated PNG (missing IEND trailer)");
    }
    return { width, height, format: "PNG" };
  }

  if (picture.length < 4 || picture[0] !== 0xff || picture[1] !== 0xd8) {
    reject("missing JPEG start marker (FFD8)");
  }
  if (
    picture[picture.length - 2] !== 0xff ||
    picture[picture.length - 1] !== 0xd9
  ) {
    reject("truncated JPEG (missing end marker FFD9)");
  }
  if (picture.length > MAX_BYTES) {
    reject(`${picture.length} bytes exceeds the 1 MiB gate cap`);
  }

  // Scan the JPEG marker segments for the frame header (SOF0/SOF2), which
  // carries the pixel dimensions. Standalone markers (RSTn, TEM) and the
  // start-of-scan data have no length field and are skipped over.
  const standalone = new Set([0x01, 0xd0, 0xd1, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8]);
  let offset = 2;
  while (offset + 1 < picture.length) {
    if (picture[offset] !== 0xff) {
      reject(`unexpected byte 0x${picture[offset].toString(16)} at offset ${offset} where a marker was expected`);
    }
    const marker = picture[offset + 1];
    if (marker === 0xd9) break; // end of image without a frame header
    if (standalone.has(marker)) {
      offset += 2;
      continue;
    }
    if (marker === 0xda) {
      reject("reached scan data before any frame header");
    }
    if (offset + 4 > picture.length) {
      reject("segment header runs past the end of the file");
    }
    const segmentLength = picture.readUInt16BE(offset + 2);
    if (marker === 0xc0 || marker === 0xc2) {
      if (offset + 9 > picture.length) {
        reject("frame header is cut short");
      }
      const height = picture.readUInt16BE(offset + 5);
      const width = picture.readUInt16BE(offset + 7);
      if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
        reject(
          `dimensions ${width}x${height} do not match the required ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
        );
      }
      return { width, height, format: "JPEG" };
    }
    offset += 2 + segmentLength;
  }
  reject("no JPEG frame header found");
}
