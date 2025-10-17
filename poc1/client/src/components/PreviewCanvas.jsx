import { useEffect, useRef } from 'react';

const PreviewCanvas = ({ asset, options }) => {
  const canvasRef = useRef(null);
  const mediaRef = useRef(null);

  useEffect(() => {
    if (!asset) return;

    const updateCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      const media = mediaRef.current;
      if (!media) return;

      // Set canvas size based on media dimensions
      const width = media.naturalWidth || media.videoWidth || media.width;
      const height = media.naturalHeight || media.videoHeight || media.height;
      
      if (!width || !height) return;
      
      canvas.width = width;
      canvas.height = height;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Apply background first (full canvas)
      if (options.background) {
        if (options.background === 'blur') {
          // Create blurred background
          ctx.save();
          ctx.filter = 'blur(20px)';
          ctx.drawImage(media, -20, -20, canvas.width + 40, canvas.height + 40);
          ctx.filter = 'none';
          ctx.restore();
        } else {
          // Solid color background
          ctx.fillStyle = options.background;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      // Apply zoom
      const scale = options.zoom || 1;
      if (scale !== 1) {
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.scale(scale, scale);
        ctx.translate(-canvas.width / 2, -canvas.height / 2);
      }

      // Apply frame styling
      let frameOffset = { x: 0, y: 0, width: canvas.width, height: canvas.height };
      
      if (options.frame === 'macbook' || options.frame === 'rounded') {
        // Add padding for frame
        const padding = 60;
        frameOffset = {
          x: padding,
          y: padding,
          width: canvas.width - padding * 2,
          height: canvas.height - padding * 2
        };
        
        // Draw the media with rounded corners using clipping
        ctx.save();
        const radius = options.frame === 'macbook' ? 12 : 20;
        ctx.beginPath();
        ctx.roundRect(frameOffset.x, frameOffset.y, frameOffset.width, frameOffset.height, radius);
        ctx.clip();
      }
      
      // Draw the media
      ctx.drawImage(media, frameOffset.x, frameOffset.y, frameOffset.width, frameOffset.height);

      if (options.frame === 'macbook' || options.frame === 'rounded') {
        ctx.restore();
        
        // Add MacBook notch if applicable
        if (options.frame === 'macbook') {
          ctx.fillStyle = '#1f2937';
          const notchWidth = 150;
          const notchHeight = 25;
          const notchX = (canvas.width - notchWidth) / 2;
          ctx.fillRect(notchX, frameOffset.y, notchWidth, notchHeight);
        }
      }
      
      if (scale !== 1) {
        ctx.restore();
      }

      // Apply effects
      if (options.effects?.includes('shadow')) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 10;
        ctx.shadowOffsetY = 10;
      }

      if (options.effects?.includes('glow')) {
        ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      }

      // Add text overlay if specified
      if (options.textOverlay) {
        const fontSize = options.textSize || 32;
        ctx.font = `bold ${fontSize}px system-ui`;
        ctx.fillStyle = 'white';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.lineWidth = Math.max(2, fontSize / 16);
        ctx.textAlign = 'center';
        
        // Calculate text position
        let textY;
        const position = options.textPosition || 'bottom';
        if (position === 'top') {
          textY = fontSize + 40;
        } else if (position === 'center') {
          textY = canvas.height / 2;
        } else {
          textY = canvas.height - 40;
        }
        
        ctx.strokeText(options.textOverlay, canvas.width / 2, textY);
        ctx.fillText(options.textOverlay, canvas.width / 2, textY);
      }
    };

    // Handle both image and video previews
    if (asset.file.type.startsWith('image/')) {
      const img = new Image();
      img.src = URL.createObjectURL(asset.file);
      img.onload = () => {
        mediaRef.current = img;
        updateCanvas();
      };
    } else if (asset.file.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(asset.file);
      video.loop = true;
      video.muted = true;
      video.onloadedmetadata = () => {
        mediaRef.current = video;
        video.play();
        updateCanvas();
      };
      video.addEventListener('play', function() {
        function step() {
          updateCanvas();
          requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }

    return () => {
      if (mediaRef.current && mediaRef.current.src) {
        URL.revokeObjectURL(mediaRef.current.src);
      }
    };
  }, [asset, options]);

  return (
    <div className="relative w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8">
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-1 shadow-2xl">
          <canvas
            ref={canvasRef}
            className="w-full h-auto rounded-lg"
          />
        </div>
      </div>
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium text-gray-600 shadow-lg">
        Live Preview
      </div>
    </div>
  );
};

export default PreviewCanvas;