import * as THREE from "three";

function canvasTexture(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paint(context);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function tatamiTexture(columns: number, rows: number, base: string, alternate: string) {
  const cell = 32;
  return canvasTexture(columns * cell, rows * cell, (context) => {
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const block = (Math.floor(column / 2) + Math.floor(row / 2)) % 2;
        context.fillStyle = block ? base : alternate;
        context.fillRect(column * cell, row * cell, cell, cell);
        context.fillStyle = "rgba(255, 238, 210, 0.035)";
        for (let line = 2; line < cell; line += 4) {
          if (block) context.fillRect(column * cell + line, row * cell, 1, cell);
          else context.fillRect(column * cell, row * cell + line, cell, 1);
        }
      }
    }
    context.strokeStyle = "rgba(0, 0, 0, 0.28)";
    context.lineWidth = 1;
    for (let column = 0; column <= columns; column += 2) {
      context.beginPath();
      context.moveTo(column * cell, 0);
      context.lineTo(column * cell, rows * cell);
      context.stroke();
    }
    for (let row = 0; row <= rows; row += 2) {
      context.beginPath();
      context.moveTo(0, row * cell);
      context.lineTo(columns * cell, row * cell);
      context.stroke();
    }
  });
}

export function woodTexture(tone: string) {
  return canvasTexture(256, 256, (context) => {
    context.fillStyle = tone;
    context.fillRect(0, 0, 256, 256);
    for (let plank = 0; plank < 8; plank += 1) {
      context.fillStyle = `rgba(0, 0, 0, ${0.08 + (plank % 3) * 0.05})`;
      context.fillRect(0, plank * 32, 256, 31);
      context.fillStyle = "rgba(0, 0, 0, 0.45)";
      context.fillRect(0, plank * 32 + 31, 256, 1);
      context.strokeStyle = "rgba(255, 220, 170, 0.05)";
      for (let grain = 0; grain < 5; grain += 1) {
        context.beginPath();
        const y = plank * 32 + 4 + grain * 6;
        context.moveTo(0, y);
        context.bezierCurveTo(80, y + 3, 170, y - 3, 256, y + 1);
        context.stroke();
      }
    }
  });
}

export function bannerTexture(glyph: string, color: string) {
  return canvasTexture(256, 512, (context) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 256, 512);
    context.strokeStyle = "rgba(240, 210, 150, 0.6)";
    context.lineWidth = 6;
    context.strokeRect(14, 14, 228, 484);
    context.fillStyle = "#f3e6cc";
    context.font = "700 170px serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    [...glyph].forEach((character, index, list) => {
      context.fillText(character, 128, 256 + (index - (list.length - 1) / 2) * 180);
    });
  });
}
