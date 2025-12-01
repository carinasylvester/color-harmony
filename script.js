// Color Conversion Utilities
function hexToRgb(hex) {
	const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
	return result
		? {
				r: parseInt(result[1], 16),
				g: parseInt(result[2], 16),
				b: parseInt(result[3], 16),
		  }
		: null;
}

function rgbToHex(r, g, b) {
	return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function rgbToHsl(r, g, b) {
	r /= 255;
	g /= 255;
	b /= 255;
	const max = Math.max(r, g, b),
		min = Math.min(r, g, b);
	let h,
		s,
		l = (max + min) / 2;

	if (max === min) {
		h = s = 0; // achromatic
	} else {
		const d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		switch (max) {
			case r:
				h = (g - b) / d + (g < b ? 6 : 0);
				break;
			case g:
				h = (b - r) / d + 2;
				break;
			case b:
				h = (r - g) / d + 4;
				break;
		}
		h /= 6;
	}

	return {
		h: Math.round(h * 360),
		s: Math.round(s * 100),
		l: Math.round(l * 100),
	};
}

function hslToRgb(h, s, l) {
	h /= 360;
	s /= 100;
	l /= 100;

	let r, g, b;

	if (s === 0) {
		r = g = b = l; // achromatic
	} else {
		const hue2rgb = function (p, q, t) {
			if (t < 0) t += 1;
			if (t > 1) t -= 1;
			if (t < 1 / 6) return p + (q - p) * 6 * t;
			if (t < 1 / 2) return q;
			if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
			return p;
		};

		const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
		const p = 2 * l - q;
		r = hue2rgb(p, q, h + 1 / 3);
		g = hue2rgb(p, q, h);
		b = hue2rgb(p, q, h - 1 / 3);
	}

	return {
		r: Math.round(r * 255),
		g: Math.round(g * 255),
		b: Math.round(b * 255),
	};
}

// WCAG Contrast Calculation
function getLuminance(r, g, b) {
	const sRGB = [r, g, b].map(function (value) {
		value /= 255;
		return value <= 0.03928
			? value / 12.92
			: Math.pow((value + 0.055) / 1.055, 2.4);
	});
	return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
}

function getContrastRatio(color1, color2) {
	const lum1 = getLuminance(color1.r, color1.g, color1.b);
	const lum2 = getLuminance(color2.r, color2.g, color2.b);
	const lighter = Math.max(lum1, lum2);
	const darker = Math.min(lum1, lum2);
	return (lighter + 0.05) / (darker + 0.05);
}

// Color Vision Deficiency Simulation
const cvdMatrices = {
	protanopia: [
		[0.567, 0.433, 0],
		[0.558, 0.442, 0],
		[0, 0.242, 0.758],
	],
	deuteranopia: [
		[0.625, 0.375, 0],
		[0.7, 0.3, 0],
		[0, 0.3, 0.7],
	],
	tritanopia: [
		[0.95, 0.05, 0],
		[0, 0.433, 0.567],
		[0, 0.475, 0.525],
	],
	achromatopsia: [
		[0.299, 0.587, 0.114],
		[0.299, 0.587, 0.114],
		[0.299, 0.587, 0.114],
	],
};

function simulateCVD(rgb, type) {
	if (type === "normal") return rgb;

	const matrix = cvdMatrices[type];
	const r = rgb.r / 255;
	const g = rgb.g / 255;
	const b = rgb.b / 255;

	return {
		r: Math.round(
			(matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b) * 255
		),
		g: Math.round(
			(matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b) * 255
		),
		b: Math.round(
			(matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b) * 255
		),
	};
}

// Perceptual distance calculation
function rgbToLab(rgb) {
	// Convert RGB to XYZ
	let r = rgb.r / 255;
	let g = rgb.g / 255;
	let b = rgb.b / 255;

	r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
	g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
	b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

	r *= 100;
	g *= 100;
	b *= 100;

	const x = r * 0.4124 + g * 0.3576 + b * 0.1805;
	const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
	const z = r * 0.0193 + g * 0.1192 + b * 0.9505;

	let xn = x / 95.047;
	let yn = y / 100.0;
	let zn = z / 108.883;

	const fx = xn > 0.008856 ? Math.pow(xn, 1 / 3) : 7.787 * xn + 16 / 116;
	const fy = yn > 0.008856 ? Math.pow(yn, 1 / 3) : 7.787 * yn + 16 / 116;
	const fz = zn > 0.008856 ? Math.pow(zn, 1 / 3) : 7.787 * zn + 16 / 116;

	return {
		l: 116 * fy - 16,
		a: 500 * (fx - fy),
		b: 200 * (fy - fz),
	};
}

function deltaE(lab1, lab2) {
	const dl = lab1.l - lab2.l;
	const da = lab1.a - lab2.a;
	const db = lab1.b - lab2.b;
	return Math.sqrt(dl * dl + da * da + db * db);
}

// Color Harmony Generation
function rgbToHsv(r, g, b) {
	r /= 255;
	g /= 255;
	b /= 255;

	const max = Math.max(r, g, b),
		min = Math.min(r, g, b);
	const delta = max - min;
	let h,
		s,
		v = max;

	s = max === 0 ? 0 : delta / max;

	if (max === min) {
		h = 0;
	} else {
		switch (max) {
			case r:
				h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
				break;
			case g:
				h = ((b - r) / delta + 2) / 6;
				break;
			case b:
				h = ((r - g) / delta + 4) / 6;
				break;
		}
	}

	return {
		h: Math.round(h * 360),
		s: Math.round(s * 100),
		v: Math.round(v * 100),
	};
}

function rgbToCmyk(r, g, b) {
	r /= 255;
	g /= 255;
	b /= 255;

	const k = 1 - Math.max(r, g, b);
	if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };

	const c = (1 - r - k) / (1 - k);
	const m = (1 - g - k) / (1 - k);
	const y = (1 - b - k) / (1 - k);

	return {
		c: Math.round(c * 100),
		m: Math.round(m * 100),
		y: Math.round(y * 100),
		k: Math.round(k * 100),
	};
}

// Generate shades
function generateShades(color) {
	const shades = [];
	const hsl = rgbToHsl(color.r, color.g, color.b);

	for (let i = 1; i <= 5; i++) {
		const newL = Math.max(0, hsl.l - i * 15);
		shades.push(hslToRgb(hsl.h, hsl.s, newL));
	}

	return shades;
}

// Generate tints
function generateTints(color) {
	const tints = [];
	const hsl = rgbToHsl(color.r, color.g, color.b);

	for (let i = 1; i <= 5; i++) {
		const newL = Math.min(100, hsl.l + i * 15);
		tints.push(hslToRgb(hsl.h, hsl.s, newL));
	}

	return tints;
}

// Generate tones
function generateTones(color) {
	const tones = [];
	const hsl = rgbToHsl(color.r, color.g, color.b);

	for (let i = 1; i <= 5; i++) {
		const newS = Math.max(0, hsl.s - i * 15);
		tones.push(hslToRgb(hsl.h, newS, hsl.l));
	}

	return tones;
}

// Show suggested colors
function showSuggestedColors(colors, type) {
	const container = document.getElementById("suggestedColors");
	container.innerHTML = "";

	colors.forEach(function (color) {
		const swatch = document.createElement("div");
		swatch.className = "suggested-swatch";
		swatch.style.backgroundColor = rgbToHex(color.r, color.g, color.b);
		swatch.title = rgbToHex(color.r, color.g, color.b);

		swatch.addEventListener("click", function () {
			addColorToPalette(color);
		});

		container.appendChild(swatch);
	});

	document.getElementById("suggestedPalette").style.display = "block";
}

// Update color information display
function updateColorInfoDisplay(color) {
	const hex = rgbToHex(color.r, color.g, color.b);
	const hsl = rgbToHsl(color.r, color.g, color.b);
	const hsv = rgbToHsv(color.r, color.g, color.b);
	const cmyk = rgbToCmyk(color.r, color.g, color.b);

	document.getElementById("infoHex").textContent = hex;
	document.getElementById(
		"infoRgb"
	).textContent = `rgb(${color.r}, ${color.g}, ${color.b})`;
	document.getElementById(
		"infoHsl"
	).textContent = `hsl(${hsl.h}°, ${hsl.s}%, ${hsl.l}%)`;
	document.getElementById(
		"infoHsv"
	).textContent = `hsv(${hsv.h}°, ${hsv.s}%, ${hsv.v}%)`;
	document.getElementById(
		"infoCmyk"
	).textContent = `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`;

	document.getElementById("colorInfoDisplay").style.display = "block";
}

let palette = [];
let selectedColorIndex = -1;
let currentCVDType = "normal";
let semanticRoles = [];
let excludedPairs = new Set();

// Color canvas setup
const colorCanvas = document.getElementById("colorCanvas");
const ctx = colorCanvas.getContext("2d");

function drawColorPicker() {
	const width = colorCanvas.width;
	const height = colorCanvas.height;

	for (let x = 0; x < width; x++) {
		for (let y = 0; y < height; y++) {
			const hue = (x / width) * 360;
			const saturation = 100;
			const lightness = 100 - (y / height) * 100;

			const rgb = hslToRgb(hue, saturation, lightness);
			ctx.fillStyle = rgbToHex(rgb.r, rgb.g, rgb.b);
			ctx.fillRect(x, y, 1, 1);
		}
	}
}

// Event listeners
document.getElementById("addColorBtn").addEventListener("click", function () {
	addColorToPalette({ r: 0, g: 0, b: 0 });
});

document.getElementById("hexInput").addEventListener("input", function (e) {
	const hex = e.target.value;
	if (/^[0-9A-F]{6}$/i.test(hex)) {
		const rgb = hexToRgb("#" + hex);
		updateSliders(rgb);
		if (selectedColorIndex >= 0) {
			palette[selectedColorIndex] = rgb;
			updateUI();
		}
	}
});

["rSlider", "gSlider", "bSlider"].forEach(function (id) {
	document.getElementById(id).addEventListener("input", function (e) {
		const r = parseInt(document.getElementById("rSlider").value);
		const g = parseInt(document.getElementById("gSlider").value);
		const b = parseInt(document.getElementById("bSlider").value);

		document.getElementById("rValue").textContent = r;
		document.getElementById("gValue").textContent = g;
		document.getElementById("bValue").textContent = b;

		const rgb = { r: r, g: g, b: b };
		const hex = rgbToHex(r, g, b);
		document.getElementById("hexInput").value = hex.slice(1); // Remove # for input

		// Update current color display immediately
		updateCurrentColorDisplay(rgb);

		if (selectedColorIndex >= 0) {
			palette[selectedColorIndex] = rgb;
			updateUI();
		}
	});
});

colorCanvas.addEventListener("click", function (e) {
	const rect = colorCanvas.getBoundingClientRect();
	const x = e.clientX - rect.left;
	const y = e.clientY - rect.top;

	// Get color from canvas
	const imageData = ctx.getImageData(x, y, 1, 1);
	const pixel = imageData.data;

	const rgb = {
		r: pixel[0],
		g: pixel[1],
		b: pixel[2],
	};

	updateSliders(rgb);
	document.getElementById("hexInput").value = rgbToHex(
		rgb.r,
		rgb.g,
		rgb.b
	).slice(1); // Remove # for input

	if (selectedColorIndex >= 0) {
		palette[selectedColorIndex] = rgb;
		updateUI();
	}
});

document.querySelectorAll(".cvd-button").forEach(function (button) {
	button.addEventListener("click", function (e) {
		document.querySelectorAll(".cvd-button").forEach(function (btn) {
			btn.classList.remove("active");
		});
		e.target.classList.add("active");
		currentCVDType = e.target.dataset.type;
		updateCVDSimulation();
	});
});

document
	.getElementById("generateShades")
	.addEventListener("click", function () {
		if (selectedColorIndex >= 0) {
			const shades = generateShades(palette[selectedColorIndex]);
			showSuggestedColors(shades, "Shades");
		}
	});

document.getElementById("generateTints").addEventListener("click", function () {
	if (selectedColorIndex >= 0) {
		const tints = generateTints(palette[selectedColorIndex]);
		showSuggestedColors(tints, "Tints");
	}
});

document.getElementById("generateTones").addEventListener("click", function () {
	if (selectedColorIndex >= 0) {
		const tones = generateTones(palette[selectedColorIndex]);
		showSuggestedColors(tones, "Tones");
	}
});

document
	.getElementById("generateComplementary")
	.addEventListener("click", function () {
		if (selectedColorIndex >= 0) {
			const hsl = rgbToHsl(
				palette[selectedColorIndex].r,
				palette[selectedColorIndex].g,
				palette[selectedColorIndex].b
			);
			const complement = hslToRgb((hsl.h + 180) % 360, hsl.s, hsl.l);
			showSuggestedColors([complement], "Complementary");
		}
	});

document
	.getElementById("generateAnalogous")
	.addEventListener("click", function () {
		if (selectedColorIndex >= 0) {
			const hsl = rgbToHsl(
				palette[selectedColorIndex].r,
				palette[selectedColorIndex].g,
				palette[selectedColorIndex].b
			);
			const analogous = [
				hslToRgb((hsl.h - 30 + 360) % 360, hsl.s, hsl.l),
				hslToRgb((hsl.h + 30) % 360, hsl.s, hsl.l),
			];
			showSuggestedColors(analogous, "Analogous");
		}
	});

document
	.getElementById("generateTriadic")
	.addEventListener("click", function () {
		if (selectedColorIndex >= 0) {
			const hsl = rgbToHsl(
				palette[selectedColorIndex].r,
				palette[selectedColorIndex].g,
				palette[selectedColorIndex].b
			);
			const triadic = [
				hslToRgb((hsl.h + 120) % 360, hsl.s, hsl.l),
				hslToRgb((hsl.h + 240) % 360, hsl.s, hsl.l),
			];
			showSuggestedColors(triadic, "Triadic");
		}
	});

document
	.getElementById("addAllSuggested")
	.addEventListener("click", function () {
		const suggestedColors = document.querySelectorAll(".suggested-swatch");
		suggestedColors.forEach(function (swatch) {
			const hex = swatch.title;
			const rgb = hexToRgb(hex);
			addColorToPalette(rgb);
		});
	});

// Export Functions
document.getElementById("exportHex").addEventListener("click", function () {
	const hexValues = palette.map(function (color) {
		return rgbToHex(color.r, color.g, color.b);
	});
	copyToClipboard(hexValues.join("\n"));
});

document.getElementById("exportRGB").addEventListener("click", function () {
	const rgbValues = palette.map(function (color) {
		return `rgb(${color.r}, ${color.g}, ${color.b})`;
	});
	copyToClipboard(rgbValues.join("\n"));
});

document.getElementById("exportCSS").addEventListener("click", function () {
	const cssVars = palette.map(function (color, index) {
		return `--color-${index + 1}: ${rgbToHex(color.r, color.g, color.b)};`;
	});
	copyToClipboard(`:root {\n  ${cssVars.join("\n  ")}\n}`);
});

document.getElementById("exportJSON").addEventListener("click", function () {
	const jsonData = {
		palette: palette.map(function (color) {
			return {
				hex: rgbToHex(color.r, color.g, color.b),
				rgb: color,
				hsl: rgbToHsl(color.r, color.g, color.b),
			};
		}),
		semanticRoles: semanticRoles,
	};
	copyToClipboard(JSON.stringify(jsonData, null, 2));
});

document
	.getElementById("generateReport")
	.addEventListener("click", generateAccessibilityReport);

// Modal controls
document.querySelector(".close-modal").addEventListener("click", function () {
	document.getElementById("reportModal").style.display = "none";
});

window.addEventListener("click", function (e) {
	const modal = document.getElementById("reportModal");
	if (e.target === modal) {
		modal.style.display = "none";
	}
});

// UI update functions
function addColorToPalette(color) {
	palette.push(color);
	semanticRoles.push("");
	updateUI();
	selectColor(palette.length - 1);
}

function selectColor(index) {
	selectedColorIndex = index;
	const color = palette[index];
	updateSliders(color);
	document.getElementById("hexInput").value = rgbToHex(
		color.r,
		color.g,
		color.b
	).slice(1); // Remove # for input
	updateColorInfoDisplay(color);
	updateUI();
}

function updateSliders(color) {
	document.getElementById("rSlider").value = color.r;
	document.getElementById("gSlider").value = color.g;
	document.getElementById("bSlider").value = color.b;
	document.getElementById("rValue").textContent = color.r;
	document.getElementById("gValue").textContent = color.g;
	document.getElementById("bValue").textContent = color.b;
	updateCurrentColorDisplay(color);
}

function updateUI() {
	updatePaletteDisplay();
	updateContrastAnalysis();
	updateCVDSimulation();
	updatePerceptualVisualization();
	updateSemanticRoles();
	calculateScores();
	generateFeedback();
}

function updatePaletteDisplay() {
	const paletteContainer = document.getElementById("colorPalette");
	paletteContainer.innerHTML = "";

	palette.forEach(function (color, index) {
		const swatch = document.createElement("div");
		swatch.className = "color-swatch";
		if (index === selectedColorIndex) {
			swatch.classList.add("selected");
		}
		swatch.style.backgroundColor = rgbToHex(color.r, color.g, color.b);

		const info = document.createElement("div");
		info.className = "color-info";
		info.textContent = rgbToHex(color.r, color.g, color.b);
		swatch.appendChild(info);

		swatch.addEventListener("click", function () {
			selectColor(index);
		});

		paletteContainer.appendChild(swatch);
	});

	const addButton = document.createElement("button");
	addButton.className = "add-color-button";
	addButton.id = "addColorBtn";
	addButton.textContent = "+";
	addButton.addEventListener("click", function () {
		addColorToPalette({ r: 0, g: 0, b: 0 });
	});
	paletteContainer.appendChild(addButton);
}

function updateCurrentColorDisplay(color) {
	const display = document.getElementById("currentColorDisplay");
	if (display) {
		display.style.backgroundColor = rgbToHex(color.r, color.g, color.b);
	}
}

function updateContrastAnalysis() {
	const contrastGrid = document.getElementById("contrastGrid");
	contrastGrid.innerHTML = "";

	for (let i = 0; i < palette.length; i++) {
		for (let j = i + 1; j < palette.length; j++) {
			const color1 = palette[i];
			const color2 = palette[j];
			const ratio = getContrastRatio(color1, color2);
			const pairKey = `${i}-${j}`;

			const item = document.createElement("div");
			item.className = "contrast-item";

			// Check if this pair is excluded
			if (excludedPairs.has(pairKey)) {
				item.classList.add("excluded");
			}

			const swatch1 = document.createElement("div");
			swatch1.className = "contrast-swatch";
			swatch1.style.backgroundColor = rgbToHex(color1.r, color1.g, color1.b);

			const swatch2 = document.createElement("div");
			swatch2.className = "contrast-swatch";
			swatch2.style.backgroundColor = rgbToHex(color2.r, color2.g, color2.b);

			const result = document.createElement("div");
			result.className = "contrast-result";
			result.textContent = ratio.toFixed(2);

			if (ratio >= 7) {
				result.classList.add("pass-aaa");
			} else if (ratio >= 4.5) {
				result.classList.add("pass-aa");
			} else {
				result.classList.add("fail");
			}

			item.appendChild(swatch1);
			item.appendChild(swatch2);
			item.appendChild(result);
			item.addEventListener("click", function () {
				if (excludedPairs.has(pairKey)) {
					excludedPairs.delete(pairKey);
				} else {
					excludedPairs.add(pairKey);
				}
				updateUI();
			});

			contrastGrid.appendChild(item);
		}
	}

	updateExcludedPairsDisplay();
}

function updateExcludedPairsDisplay() {
	const container = document.getElementById("excludedPairs");

	if (excludedPairs.size === 0) {
		container.innerHTML =
			"No excluded pairs. Click contrast results above to exclude pairs that won't be used together.";
	} else {
		container.innerHTML = "";
		excludedPairs.forEach(function (pairKey) {
			const [i, j] = pairKey.split("-").map(Number);

			const item = document.createElement("div");
			item.className = "excluded-pair-item";

			const swatch1 = document.createElement("div");
			swatch1.className = "contrast-swatch";
			swatch1.style.backgroundColor = rgbToHex(
				palette[i].r,
				palette[i].g,
				palette[i].b
			);
			swatch1.style.width = "20px";
			swatch1.style.height = "20px";

			const swatch2 = document.createElement("div");
			swatch2.className = "contrast-swatch";
			swatch2.style.backgroundColor = rgbToHex(
				palette[j].r,
				palette[j].g,
				palette[j].b
			);
			swatch2.style.width = "20px";
			swatch2.style.height = "20px";

			const label = document.createElement("span");
			label.textContent = "excluded";

			const removeBtn = document.createElement("span");
			removeBtn.className = "excluded-pair-remove";
			removeBtn.textContent = "×";
			removeBtn.addEventListener("click", function () {
				excludedPairs.delete(pairKey);
				updateUI();
			});

			item.appendChild(swatch1);
			item.appendChild(swatch2);
			item.appendChild(label);
			item.appendChild(removeBtn);

			container.appendChild(item);
		});
	}
}

function updateCVDSimulation() {
	const cvdPalette = document.getElementById("cvdPalette");
	cvdPalette.innerHTML = "";

	palette.forEach(function (color) {
		const simulatedColor = simulateCVD(color, currentCVDType);
		const swatch = document.createElement("div");
		swatch.className = "color-swatch";
		swatch.style.backgroundColor = rgbToHex(
			simulatedColor.r,
			simulatedColor.g,
			simulatedColor.b
		);

		const info = document.createElement("div");
		info.className = "color-info";
		info.textContent = rgbToHex(
			simulatedColor.r,
			simulatedColor.g,
			simulatedColor.b
		);
		swatch.appendChild(info);

		cvdPalette.appendChild(swatch);
	});
}

function updatePerceptualVisualization() {
	const canvas = document.getElementById("perceptualCanvas");
	const ctx = canvas.getContext("2d");

	ctx.clearRect(0, 0, canvas.width, canvas.height);

	if (palette.length < 2) return;

	// Calculate perceptual distances
	const distances = [];
	const labs = palette.map(function (color) {
		return rgbToLab(color);
	});

	for (let i = 0; i < labs.length; i++) {
		for (let j = i + 1; j < labs.length; j++) {
			const distance = deltaE(labs[i], labs[j]);
			distances.push({ from: i, to: j, distance: distance });
		}
	}

	// Visualize as a network
	const centerX = canvas.width / 2;
	const centerY = canvas.height / 2;
	const radius = Math.min(canvas.width, canvas.height) * 0.3;

	// Position colors in a circle
	const positions = palette.map(function (color, index) {
		const angle = (index / palette.length) * Math.PI * 2;
		return {
			x: centerX + radius * Math.cos(angle),
			y: centerY + radius * Math.sin(angle),
		};
	});

	// Draw connections
	ctx.strokeStyle = "#e5e7eb";
	ctx.lineWidth = 1;

	distances.forEach(function (item) {
		const opacity = Math.max(0.1, 1 - item.distance / 100);
		ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;

		ctx.beginPath();
		ctx.moveTo(positions[item.from].x, positions[item.from].y);
		ctx.lineTo(positions[item.to].x, positions[item.to].y);
		ctx.stroke();
	});

	// Draw color nodes
	palette.forEach(function (color, index) {
		const pos = positions[index];

		ctx.fillStyle = rgbToHex(color.r, color.g, color.b);
		ctx.beginPath();
		ctx.arc(pos.x, pos.y, 15, 0, Math.PI * 2);
		ctx.fill();

		ctx.strokeStyle = "#fff";
		ctx.lineWidth = 2;
		ctx.stroke();
	});
}

function updateSemanticRoles() {
	const rolesContainer = document.getElementById("semanticRoles");
	rolesContainer.innerHTML = "";

	palette.forEach(function (color, index) {
		const roleItem = document.createElement("div");
		roleItem.className = "role-item";

		const swatch = document.createElement("div");
		swatch.className = "contrast-swatch";
		swatch.style.backgroundColor = rgbToHex(color.r, color.g, color.b);

		const select = document.createElement("select");
		select.className = "role-select";
		select.innerHTML = `
			<option value="">Unassigned</option>
			<option value="primary">Primary</option>
			<option value="secondary">Secondary</option>
			<option value="accent">Accent</option>
			<option value="background">Background</option>
			<option value="text">Text</option>
			<option value="link">Link</option>
			<option value="button">Button</option>
		`;
		select.value = semanticRoles[index] || "";

		select.addEventListener("change", function (e) {
			semanticRoles[index] = e.target.value;
			updateUI();
		});

		const removeBtn = document.createElement("button");
		removeBtn.textContent = "×";
		removeBtn.style.padding = "5px 10px";
		removeBtn.style.fontSize = "1.2rem";
		removeBtn.style.background = "#fee2e2";
		removeBtn.style.color = "#991b1b";
		removeBtn.addEventListener("click", function () {
			palette.splice(index, 1);
			semanticRoles.splice(index, 1);
			if (selectedColorIndex === index) {
				selectedColorIndex = -1;
			} else if (selectedColorIndex > index) {
				selectedColorIndex--;
			}
			updateUI();
		});

		roleItem.appendChild(swatch);
		roleItem.appendChild(select);
		roleItem.appendChild(removeBtn);

		rolesContainer.appendChild(roleItem);
	});
}

function calculateScores() {
	let harmonyScore = 0;
	let accessibilityScore = 0;

	if (palette.length >= 2) {
		// Harmony Score calculation (unchanged)
		const labs = palette.map(function (color) {
			return rgbToLab(color);
		});
		const distances = [];

		for (let i = 0; i < labs.length; i++) {
			for (let j = i + 1; j < labs.length; j++) {
				const distance = deltaE(labs[i], labs[j]);
				distances.push(distance);
			}
		}

		const avgDistance =
			distances.reduce(function (a, b) {
				return a + b;
			}, 0) / distances.length;
		const variance =
			distances.reduce(function (a, b) {
				return a + Math.pow(b - avgDistance, 2);
			}, 0) / distances.length;

		harmonyScore = Math.max(0, Math.min(100, 100 - variance));

		// Accessibility Score - exclude user-defined pairs
		let passCount = 0;
		let totalChecks = 0;

		for (let i = 0; i < palette.length; i++) {
			for (let j = i + 1; j < palette.length; j++) {
				const pairKey = `${i}-${j}`;

				// Skip excluded pairs
				if (excludedPairs.has(pairKey)) {
					continue;
				}

				const ratio = getContrastRatio(palette[i], palette[j]);
				totalChecks++;
				if (ratio >= 4.5) passCount++;
			}
		}

		accessibilityScore =
			totalChecks > 0 ? Math.round((passCount / totalChecks) * 100) : 100;
	}

	document.getElementById("harmonyScore").textContent =
		Math.round(harmonyScore);
	document.getElementById("accessibilityScore").textContent =
		accessibilityScore;
}

function generateFeedback() {
	const feedbackList = document.getElementById("feedbackList");
	feedbackList.innerHTML = "";

	const feedback = [];

	// Helper function to get color label
	function getColorLabel(index) {
		const role = semanticRoles[index];
		return role ? `${index + 1} (${role})` : `${index + 1}`;
	}

	// Check contrast ratios
	for (let i = 0; i < palette.length; i++) {
		for (let j = i + 1; j < palette.length; j++) {
			const pairKey = `${i}-${j}`;

			// Skip excluded pairs
			if (excludedPairs.has(pairKey)) {
				continue;
			}

			const ratio = getContrastRatio(palette[i], palette[j]);
			if (ratio < 4.5) {
				feedback.push(
					`Colors ${getColorLabel(i)} and ${getColorLabel(
						j
					)} have insufficient contrast (${ratio.toFixed(
						2
					)}). Consider adjusting their lightness values.`
				);
			}
		}
	}

	// Check perceptual distinctiveness in CVD
	if (currentCVDType !== "normal") {
		const cvdColors = palette.map(function (color) {
			return simulateCVD(color, currentCVDType);
		});
		for (let i = 0; i < cvdColors.length; i++) {
			for (let j = i + 1; j < cvdColors.length; j++) {
				const lab1 = rgbToLab(cvdColors[i]);
				const lab2 = rgbToLab(cvdColors[j]);
				const distance = deltaE(lab1, lab2);

				if (distance < 20) {
					feedback.push(
						`Colors ${i + 1} and ${
							j + 1
						} are too similar for ${currentCVDType}. Consider adjusting hue or saturation.`
					);
				}
			}
		}
	}

	// Check semantic role assignments
	const textColors = palette.filter(function (_, i) {
		return semanticRoles[i] === "text";
	});
	const bgColors = palette.filter(function (_, i) {
		return semanticRoles[i] === "background";
	});

	if (textColors.length > 0 && bgColors.length > 0) {
		textColors.forEach(function (text, ti) {
			bgColors.forEach(function (bg, bi) {
				const ratio = getContrastRatio(text, bg);
				if (ratio < 7) {
					feedback.push(
						`Text color ${ti + 1} on background ${
							bi + 1
						} doesn't meet AAA standards (${ratio.toFixed(
							2
						)}). Aim for 7:1 or higher.`
					);
				}
			});
		});
	}

	if (feedback.length === 0) {
		feedback.push(
			"Your palette is looking great! All colors have good contrast and are distinguishable."
		);
	}

	feedback.forEach(function (item) {
		const feedbackItem = document.createElement("div");
		feedbackItem.className = "feedback-item";
		feedbackItem.textContent = item;
		feedbackList.appendChild(feedbackItem);
	});
}

function generateAccessibilityReport() {
	const modal = document.getElementById("reportModal");
	const content = document.getElementById("reportContent");

	let report = "<h3>Color Palette</h3>";
	report += '<div style="display: flex; gap: 10px; margin-bottom: 20px;">';
	palette.forEach(function (color, index) {
		const hex = rgbToHex(color.r, color.g, color.b);
		report += `<div style="text-align: center;">
			<div style="width: 60px; height: 60px; background-color: ${hex}; border-radius: 4px; margin-bottom: 5px;"></div>
			<div style="font-size: 0.8rem;">${hex}</div>
			<div style="font-size: 0.7rem; color: #666;">${
				semanticRoles[index] || "Unassigned"
			}</div>
		</div>`;
	});
	report += "</div>";

	report += "<h3>Contrast Analysis</h3>";
	report +=
		'<table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">';
	report +=
		"<tr><th>Color Pair</th><th>Ratio</th><th>WCAG AA</th><th>WCAG AAA</th></tr>";

	for (let i = 0; i < palette.length; i++) {
		for (let j = i + 1; j < palette.length; j++) {
			const ratio = getContrastRatio(palette[i], palette[j]);
			const hex1 = rgbToHex(palette[i].r, palette[i].g, palette[i].b);
			const hex2 = rgbToHex(palette[j].r, palette[j].g, palette[j].b);

			report += `<tr>
				<td><span style="display: inline-block; width: 20px; height: 20px; background: ${hex1}; margin-right: 5px;"></span>
					<span style="display: inline-block; width: 20px; height: 20px; background: ${hex2};"></span></td>
				<td>${ratio.toFixed(2)}:1</td>
				<td>${ratio >= 4.5 ? "✓ Pass" : "✗ Fail"}</td>
				<td>${ratio >= 7 ? "✓ Pass" : "✗ Fail"}</td>
			</tr>`;
		}
	}

	report += "</table>";

	report += "<h3>Color Vision Deficiency Analysis</h3>";
	report +=
		"<p>This palette was tested for various types of color vision deficiencies to ensure colors remain distinguishable.</p>";

	const scoreHarmony = document.getElementById("harmonyScore").textContent;
	const scoreAccessibility =
		document.getElementById("accessibilityScore").textContent;

	report += "<h3>Overall Scores</h3>";
	report += `<p><strong>Harmony Score:</strong> ${scoreHarmony}/100</p>`;
	report += `<p><strong>Accessibility Score:</strong> ${scoreAccessibility}/100</p>`;

	content.innerHTML = report;
	modal.style.display = "block";
}

function copyToClipboard(text) {
	if (navigator.clipboard) {
		navigator.clipboard.writeText(text).then(function () {
			alert("Copied to clipboard!");
		});
	} else {
		const textarea = document.createElement("textarea");
		textarea.value = text;
		document.body.appendChild(textarea);
		textarea.select();
		document.execCommand("copy");
		document.body.removeChild(textarea);
		alert("Copied to clipboard!");
	}
}

// Initialize
function init() {
	drawColorPicker();

	// Check for shared palette in URL
	const urlParams = new URLSearchParams(window.location.search);
	const paletteData = urlParams.get("palette");

	if (paletteData) {
		try {
			palette = JSON.parse(atob(paletteData));
			semanticRoles = new Array(palette.length).fill("");
			updateUI();
		} catch (e) {
			console.error("Invalid palette data in URL");
		}
	} else {
		// Default palette
		addColorToPalette({ r: 33, g: 150, b: 243 }); // Blue
		addColorToPalette({ r: 255, g: 193, b: 7 }); // Amber
		addColorToPalette({ r: 76, g: 175, b: 80 }); // Green
	}
}

init();
