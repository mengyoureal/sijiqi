import * as THREE from 'three';

let cachedTexture: THREE.CanvasTexture | null = null;

export function generateInkMountains(): THREE.CanvasTexture {
  if (cachedTexture) return cachedTexture;

  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) throw new Error('No 2d context');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const drawRange = (baseY: number, heightVariance: number, roughness: number, opacity: number) => {
    let heights = new Float32Array(canvas.width + 1);
    let currentHeight = baseY + heightVariance * 0.5;
    let slope = (Math.random() - 0.5) * roughness;

    // Generate jagged mountain line using damped random walk
    let maxH = 0;
    for (let x = 0; x <= canvas.width; x++) {
      heights[x] = currentHeight;
      if (currentHeight > maxH) maxH = currentHeight;
      
      currentHeight += slope;
      slope += (Math.random() - 0.5) * roughness * 0.15;
      slope *= 0.98; // damping to prevent wild spikes

      // Force tendency back to center
      if (currentHeight < baseY) slope += roughness * 0.05;
      if (currentHeight > baseY + heightVariance) slope -= roughness * 0.05;
    }

    // Draw solid mask path
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = 0; x <= canvas.width; x++) {
      ctx.lineTo(x, canvas.height - heights[x]);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    
    // Authentic Ink Wash: Gradient fades into mist at the bottom
    const peakPos = canvas.height - maxH;
    const grad = ctx.createLinearGradient(0, Math.max(0, peakPos), 0, canvas.height);
    grad.addColorStop(0, `rgba(18, 22, 21, ${opacity})`);       // Dark concentrated ink
    grad.addColorStop(0.5, `rgba(18, 22, 21, ${opacity * 0.4})`); // Diluted ink spread
    grad.addColorStop(1, `rgba(18, 22, 21, 0)`);                // Fades completely into paper

    // Distant mountains are blurrier
    const blurAmount = Math.max(0, (1 - opacity) * 15);
    if (blurAmount > 0) ctx.filter = `blur(${blurAmount}px)`;
    
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.filter = 'none';

    // Dry brush scattered dots on the sharp peaks for texture
    ctx.globalCompositeOperation = 'source-atop'; // Only draw inside the mountain
    ctx.fillStyle = `rgba(10, 14, 12, ${opacity * 0.8})`;
    for(let x = 0; x <= canvas.width; x += Math.random() * 20 + 5) {
        if (Math.random() > 0.85) { // 15% chance of a splatter
            const r = Math.random() * 10 + 2;
            const h = canvas.height - heights[x] + (Math.random() * 20); // slightly below peak
            ctx.beginPath();
            ctx.ellipse(x, h, r, r * 0.4, Math.random() * Math.PI, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  // Build the landscape back to front (Far to Near)
  // arguments: baseY, heightVariance, roughness, opacity
  drawRange(400, 200, 25, 0.2); // Farthest layer (tall, very faint)
  drawRange(300, 150, 20, 0.4); 
  drawRange(200, 180, 35, 0.6); 
  drawRange(100, 250, 45, 0.8); 
  drawRange(0,   300, 60, 0.95); // Foreground (lowest base, darkest, most jagged)

  cachedTexture = new THREE.CanvasTexture(canvas);
  cachedTexture.wrapS = THREE.RepeatWrapping;
  cachedTexture.wrapT = THREE.ClampToEdgeWrapping;
  cachedTexture.flipY = false; // CRITICAL: This puts the mountains at the bottom of the 3D cylinder
  cachedTexture.colorSpace = THREE.SRGBColorSpace;
  return cachedTexture;
}
