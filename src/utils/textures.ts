export const generateAlphaMask = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Create radial gradient
    // Center (256, 256)
    // Inner radius 100 (opaque), Outer radius 240 (transparent)
    const gradient = ctx.createRadialGradient(256, 256, 120, 256, 256, 250);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(0.5, 'white');
    gradient.addColorStop(1, 'black');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    return canvas.toDataURL('image/png');
};
