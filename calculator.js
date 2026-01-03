let dragTarget = null;

function openModal(id) { document.getElementById(id).style.display = 'block'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }
function setValue(id, value) { document.getElementById(id).value = value; closeModal(id === 'hyp' ? 'hypModal' : 'heightModal'); }

function getBase() {
	const hyp = +document.getElementById('hyp').value;
	const H = +document.getElementById('height').value;
	const b = +document.getElementById('stepWidth').value;
	const t = +document.getElementById('glassThickness').value;
	if (!hyp || !H || hyp <= H) return null;
	const L = Math.sqrt(hyp * hyp - H * H);
	const angle = Math.atan(H / L) * 180 / Math.PI;
	return { hyp, H, L, angle, b, t };
}

function findVariants(base) {
	let res = [];
	for (let n = 5; n <= 25; n++) {
		const h = base.H / n;
		const stepDepth = base.L / n;
		const c = 2 * h + stepDepth;
		if (h >= 150 && h <= 180 && stepDepth >= 250 && c >= 600 && c <= 640 && base.angle >= 30 && base.angle <= 40) {
			res.push({ n, h, stepDepth, c });
		}
	}
	return res.sort((a, b) => Math.abs(a.h - 165) - Math.abs(b.h - 165));
}

function calculate() {
	const base = getBase();
	const result = document.getElementById('result');
	const svg = document.getElementById('svg');
	document.getElementById('table').innerHTML = '';
	svg.innerHTML = '';
	if (!base) { result.innerHTML = '<span class="bad">Некорректные исходные данные</span>'; return; }

	const variants = findVariants(base);
	if (!variants.length) { result.innerHTML = '<span class="bad">Нет допустимых вариантов</span>'; return; }
	const v = variants[0];
	result.innerHTML = `<div class="ok">
✔ Оптимальный вариант<br>
Ступеней: ${v.n}<br>
h=${v.h.toFixed(1)} мм<br>
b=${v.stepDepth.toFixed(1)} мм<br>
2h+b=${v.c.toFixed(0)} мм<br>
Угол=${base.angle.toFixed(1)}°<br>
Толщина стекла=${base.t} мм
</div>`;
	draw(v, base);
}

function showAll() {
	const base = getBase();
	const table = document.getElementById('table');
	if (!base) { table.innerHTML = '<span class="bad">Некорректные данные</span>'; return; }
	const variants = findVariants(base);
	if (!variants.length) { table.innerHTML = '<span class="bad">Нет допустимых вариантов</span>'; return; }

	let html = `<table><tr><th>n</th><th>h</th><th>b</th><th>2h+b</th></tr>`;
	variants.forEach((v, i) => {
		html += `<tr class="${i === 0 ? 'optimal' : ''}" onclick='draw(${JSON.stringify(v)},${JSON.stringify(base)})'>
        <td>${v.n}</td><td>${v.h.toFixed(1)}</td><td>${v.stepDepth.toFixed(1)}</td><td>${v.c.toFixed(0)}</td></tr>`;
	});
	html += '</table>';
	table.innerHTML = html;
}

function draw(v, base) {
	const svg = document.getElementById('svg');
	svg.innerHTML = '';
	const s = 0.3;
	let x = 20, y = 350;
	const stepElems = [];

	// Нарисовать ступени
	for (let i = 0; i < v.n; i++) {
		const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
		r.setAttribute("x", x);
		r.setAttribute("y", y - v.h * s);
		r.setAttribute("width", v.stepDepth * s);
		r.setAttribute("height", v.h * s);
		r.setAttribute("fill", "#cce5ff");
		r.setAttribute("stroke", "#000");
		svg.appendChild(r);
		x += v.stepDepth * s;
		y -= v.h * s;
	}

	// Две точки крепления
	const pointsCount = 2;
	const pointElems = [];
	for (let i = 0; i < pointsCount; i++) {
		let px = 20 + (i + 1) * (v.stepDepth * s * (v.n / (pointsCount + 1)));
		let py = 350 - ((i + 1) * (v.h * s * (v.n / (pointsCount + 1))));
		const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
		c.setAttribute("cx", px);
		c.setAttribute("cy", py);
		c.setAttribute("r", 6);
		c.setAttribute("fill", "red");
		c.classList.add("drag");
		svg.appendChild(c);
		pointElems.push(c);
	}

	// Drag & drop
	pointElems.forEach(c => {
		c.addEventListener("mousedown", e => {
			dragTarget = c;
		});
	});
}

document.addEventListener("mousemove", e => {
	if (dragTarget) {
		dragTarget.setAttribute("cx", e.offsetX);
		dragTarget.setAttribute("cy", e.offsetY);
	}
});
document.addEventListener("mouseup", () => { dragTarget = null; });
