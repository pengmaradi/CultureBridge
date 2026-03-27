// MorphingCanvasSoft.tsx
import { useEffect, useRef, useState } from 'react';

const BLOB_COUNT = 10; // 减少数量，让画面更清爽

interface BlobState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  size: number;
  hue: number;
  saturation: number;
  lightness: number;
  shape: number;
  speed: number;
}

export default function Morphing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blobsRef = useRef<BlobState[]>([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const animationRef = useRef<number>(undefined);

  // 初始化 blobs
  useEffect(() => {
    const updateDimensions = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setDimensions({ width, height });
      
      if (canvasRef.current) {
        canvasRef.current.width = width;
        canvasRef.current.height = height;
      }
    };
    
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // 初始化 blob 配置 - 使用柔和的颜色
  useEffect(() => {
    if (dimensions.width === 0) return;
    
    blobsRef.current = Array.from({ length: BLOB_COUNT }).map((_, i) => ({
      x: Math.random() * dimensions.width,
      y: Math.random() * dimensions.height,
      targetX: Math.random() * dimensions.width,
      targetY: Math.random() * dimensions.height,
      size: 120 + Math.sin(i) * 40,
      hue: 200 + i * 30, // 蓝绿色系为主
      saturation: 40 + Math.random() * 80, // 降低饱和度 40-70%
      lightness: 50 + Math.random() * 20, // 中等亮度 50-70%
      shape: 0,
      speed: 0.003 + Math.random() * 0.008,
    }));
  }, [dimensions]);

  // 绘制单个 blob - 柔和的渐变
  const drawBlob = (
    ctx: CanvasRenderingContext2D,
    blob: BlobState,
    time: number
  ) => {
    const { x, y, size, hue, saturation, lightness, shape } = blob;
    
    ctx.save();
    ctx.beginPath();
    
    const centerX = x + size / 2;
    const centerY = y + size / 2;
    const points = 12;
    const angleStep = (Math.PI * 2) / points;
    
    for (let i = 0; i <= points; i++) {
      const angle = i * angleStep;
      let radius = size / 2;
      
      // 柔和的变形
      const wave1 = Math.sin(angle * 3 + time * 0.001);
      const wave2 = Math.cos(angle * 4 + time * 0.0008);
      const deformation = 0.08 * (wave1 + wave2) * (Math.sin(shape) + 1);
      
      radius = radius * (0.9 + deformation);
      
      const px = centerX + Math.cos(angle) * radius;
      const py = centerY + Math.sin(angle) * radius;
      
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    
    ctx.closePath();
    
    // 柔和的径向渐变
    const gradient = ctx.createRadialGradient(
      centerX - size * 0.25, centerY - size * 0.25, 0,
      centerX, centerY, size * 0.7
    );
    
    // 使用较低的饱和度和合适的亮度
    gradient.addColorStop(0, `hsla(${hue}, ${saturation}%, ${lightness + 10}%, 0.4)`);
    gradient.addColorStop(0.5, `hsla(${hue + 15}, ${saturation - 5}%, ${lightness}%, 0.3)`);
    gradient.addColorStop(1, `hsla(${hue + 30}, ${saturation - 10}%, ${lightness - 10}%, 0.2)`);
    
    ctx.fillStyle = gradient;
    ctx.filter = 'blur(35px)'; // 更柔和的模糊
    ctx.fill();
    ctx.filter = 'none';
    ctx.restore();
  };

  // 绘制背景光晕
  const drawBackgroundGlow = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, 'rgba(20, 30, 50, 0.3)');
    gradient.addColorStop(0.5, 'rgba(15, 25, 45, 0.2)');
    gradient.addColorStop(1, 'rgba(10, 20, 40, 0.1)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  // 动画循环
  useEffect(() => {
    if (blobsRef.current.length === 0) return;
    
    let lastTime = performance.now();
    
    const animate = (currentTime: number) => {
      const delta = Math.min(currentTime - lastTime, 100) / 1000;
      lastTime = currentTime;
      
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // 更新 blob 位置
      blobsRef.current.forEach((blob) => {
        const dx = blob.targetX - blob.x;
        const dy = blob.targetY - blob.y;
        blob.x += dx * blob.speed * 20 * delta;
        blob.y += dy * blob.speed * 20 * delta;
        
        blob.shape = (blob.shape + 0.005) % (Math.PI * 2);
        
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
          blob.targetX = Math.random() * (canvas.width - blob.size);
          blob.targetY = Math.random() * (canvas.height - blob.size);
          
          // 缓慢变化颜色
          blob.hue = (blob.hue + (Math.random() - 0.5) * 20) % 360;
          blob.saturation = Math.min(70, Math.max(30, blob.saturation + (Math.random() - 0.5) * 5));
        }
        
        blob.x = Math.min(Math.max(blob.x, -blob.size * 0.5), canvas.width - blob.size * 0.5);
        blob.y = Math.min(Math.max(blob.y, -blob.size * 0.5), canvas.height - blob.size * 0.5);
      });
      
      // 清空并重绘 - 使用半透明清除，产生柔和拖尾
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 绘制背景光晕
      drawBackgroundGlow(ctx, canvas.width, canvas.height);
      
      // 绘制所有 blobs
      blobsRef.current.forEach((blob) => {
        drawBlob(ctx, blob, currentTime);
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [dimensions]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-1 pointer-events-none"
    />
  );
}
