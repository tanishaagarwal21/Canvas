const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');
const tools = document.querySelectorAll('.tool');
const colorPicker = document.getElementById('colorPicker');
const lineWidth = document.getElementById('lineWidth');
const clearBtn = document.getElementById('clear');
const saveBtn = document.getElementById('save');

// Set canvas size
canvas.width = 800;
canvas.height = 600;

// Drawing state
let isDrawing = false;
let currentTool = 'pencil';
let startX, startY;
let lastX, lastY;

// Initialize canvas
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.strokeStyle = colorPicker.value;
ctx.lineWidth = lineWidth.value;

// Tool selection
tools.forEach(tool => {
    tool.addEventListener('click', () => {
        tools.forEach(t => t.classList.remove('active'));
        tool.classList.add('active');
        currentTool = tool.id;
    });
});

// Color and line width changes
colorPicker.addEventListener('change', (e) => {
    ctx.strokeStyle = e.target.value;
    ctx.fillStyle = e.target.value;
});

lineWidth.addEventListener('change', (e) => {
    ctx.lineWidth = e.target.value;
});

// Drawing functions
function startDrawing(e) {
    isDrawing = true;
    [startX, startY] = getMousePos(e);
    [lastX, lastY] = [startX, startY];

    if (currentTool === 'text') {
        const text = prompt('Enter text:');
        if (text) {
            ctx.font = `${lineWidth.value * 4}px Arial`;
            ctx.fillText(text, startX, startY);
        }
        isDrawing = false;
    }
}

function draw(e) {
    if (!isDrawing) return;

    const [currentX, currentY] = getMousePos(e);

    switch (currentTool) {
        case 'pencil':
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(currentX, currentY);
            ctx.stroke();
            break;

        case 'rectangle':
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.putImageData(savedImageData, 0, 0);
            ctx.beginPath();
            ctx.rect(startX, startY, currentX - startX, currentY - startY);
            ctx.stroke();
            break;

        case 'circle':
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.putImageData(savedImageData, 0, 0);
            const radius = Math.sqrt(Math.pow(currentX - startX, 2) + Math.pow(currentY - startY, 2));
            ctx.beginPath();
            ctx.arc(startX, startY, radius, 0, Math.PI * 2);
            ctx.stroke();
            break;

        case 'eraser':
            ctx.strokeStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(currentX, currentY);
            ctx.stroke();
            ctx.strokeStyle = colorPicker.value;
            break;
    }

    [lastX, lastY] = [currentX, currentY];
}

function stopDrawing() {
    if (isDrawing) {
        isDrawing = false;
        if (currentTool === 'rectangle' || currentTool === 'circle') {
            savedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        }
    }
}

// Helper function to get mouse position
function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return [
        e.clientX - rect.left,
        e.clientY - rect.top
    ];
}

// Save canvas state for shapes
let savedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

// Event listeners
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// Clear canvas
clearBtn.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    savedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
});

// Save drawing
saveBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = canvas.toDataURL();
    link.click();
}); 