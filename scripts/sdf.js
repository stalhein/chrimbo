function sdTriangle(px, py, ax, ay, bx, by, cx, cy) {
	const ex0 = bx - ax, ey0 = by - ay;
	const ex1 = cx - bx, ey1 = cy - by;
	const ex2 = ax - cx, ey2 = ay - cy;

	const v0x = px - ax, v0y = py - ay;
	const v1x = px - bx, v1y = py - by;
	const v2x = px - cx, v2y = py - cy;

	const clamp01 = (t) => Math.max(0.0, Math.min(1.0, t));

	const pq0x = v0x - ex0 * clamp01((v0x * ex0 + v0y * ey0) / (ex0 * ex0 + ey0 * ey0));
	const pq0y = v0y - ey0 * clamp01((v0x * ex0 + v0y * ey0) / (ex0 * ex0 + ey0 * ey0));

	const pq1x = v1x - ex1 * clamp01((v1x * ex1 + v1y * ey1) / (ex1 * ex1 + ey1 * ey1));
	const pq1y = v1y - ey1 * clamp01((v1x * ex1 + v1y * ey1) / (ex1 * ex1 + ey1 * ey1));

	const pq2x = v2x - ex2 * clamp01((v2x * ex2 + v2y * ey2) / (ex2 * ex2 + ey2 * ey2));
	const pq2y = v2y - ey2 * clamp01((v2x * ex2 + v2y * ey2) / (ex2 * ex2 + ey2 * ey2));

	const s = Math.sign(ex0 * ey2 - ey0 * ex2);

	const d0 = Math.min(
		pq0x * pq0x + pq0y * pq0y,
		Math.min(pq1x * pq1x + pq1y * pq1y, pq2x * pq2x + pq2y * pq2y)
	);

	const inside = Math.min(
		s * (v0x * ey0 - v0y * ex0),
		Math.min(s * (v1x * ey1 - v1y * ex1), s * (v2x * ey2 - v2y * ex2))
	);

	return -Math.sqrt(d0) * Math.sign(inside);
}

function sdBox(px, py, cx, cy, halfW, halfH) {
	const dx = Math.abs(px - cx) - halfW;
	const dy = Math.abs(py - cy) - halfH;
	const outside = Math.hypot(Math.max(dx, 0.0), Math.max(dy, 0.0));
	const inside = Math.min(Math.max(dx, dy), 0.0);
	return outside + inside;
}

function baseTreeSdf(x, y) {
	const topTier = sdTriangle(x, y, 0.0, -0.82, 0.34, -0.25, -0.34, -0.25);
	const midTier = sdTriangle(x, y, 0.0, -0.46, 0.54, 0.14, -0.54, 0.14);
	const botTier = sdTriangle(x, y, 0.0, -0.06, 0.74, 0.56, -0.74, 0.56);

	return Math.min(topTier, Math.min(midTier, botTier));
}

function basePotSdf(x, y) {
	return sdBox(x, y, 0.0, 0.72, 0.13, 0.16);
}

function transformCoords(x, y) {
	const scale = 0.8;
	return {
		scale,
		sx: x / scale,
		sy: -y / scale,
	};
}

export function treeSdf(x, y) {
	const { scale, sx, sy } = transformCoords(x, y);
	return baseTreeSdf(sx, sy) * scale;
}

export function potSdf(x, y) {
	const { scale, sx, sy } = transformCoords(x, y);
	return basePotSdf(sx, sy) * scale;
}

export function sdf(x, y) {
	return Math.min(treeSdf(x, y), potSdf(x, y));
}
