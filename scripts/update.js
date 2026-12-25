
import * as constants from "./constants.js";
import { sdf, potSdf, treeSdf } from "./sdf.js";

const TILE_DIMENTION = 10;
const TILE_HALF = TILE_DIMENTION / 2;

const TILE_SIZE = 2 / TILE_DIMENTION;

const SD = 0.05;
const AD = 0.05;
const CD = 0.05;

const SF = 0.13;
const AF = 0.001;
const CF = 0.0001;

const PF = 20;

const VMAX = 0.2;

export class Simulation {
	constructor() {
		this.x = new Float32Array(constants.BOID_COUNT);
		this.y = new Float32Array(constants.BOID_COUNT);
		this.vx = new Float32Array(constants.BOID_COUNT);
		this.vy = new Float32Array(constants.BOID_COUNT);
		this.colour = new Uint32Array(constants.BOID_COUNT);

		for (let i = 0; i < constants.BOID_COUNT; ++i) {
			this.x[i] = Math.random() * 2 - 1;
			this.y[i] = Math.random() * 2 - 1;

			const theta = Math.random() * Math.PI * 2;
			const s = Math.random() * 0.25;

			this.vx[i] = Math.cos(theta) * s;
			this.vy[i] = Math.sin(theta) * s;

			if (i < constants.BOID_COUNT*6/8) {
				this.colour[i] = 0;
			} else if (i < constants.BOID_COUNT*31/32) {
				this.colour[i] = 1;
			} else {
				this.colour[i] = 2;
			}
		}

		this.order = new Int32Array(constants.BOID_COUNT);
		this.sizes = new Int32Array(TILE_DIMENTION*TILE_DIMENTION);
		this.offsets = new Int32Array(TILE_DIMENTION*TILE_DIMENTION);
	}

	update(dt) {
		const { x, y, vx, vy, order, sizes, offsets } = this;

		// Populate grid
		sizes.fill(0);
		for (let i = 0; i < constants.BOID_COUNT; ++i) {
			let tx = Math.floor(x[i] / TILE_SIZE);
			let ty = Math.floor(y[i] / TILE_SIZE);

			if (tx >= -TILE_HALF && tx < TILE_HALF && ty >= -TILE_HALF && ty < TILE_HALF) {
				let index = (ty + TILE_HALF) * TILE_DIMENTION + (tx + TILE_HALF);
				sizes[index]++;
			}
		}

		let c = 0;
		for (let i = 0; i < offsets.length; ++i) {
			offsets[i] = c;
			c += sizes[i];
			sizes[i] = 0;
		}

		for (let i = 0; i < constants.BOID_COUNT; ++i) {
			let tx = Math.floor(x[i] / TILE_SIZE);
			let ty = Math.floor(y[i] / TILE_SIZE);

			if (tx >= -TILE_HALF && tx < TILE_HALF && ty >= -TILE_HALF && ty < TILE_HALF) {
				let tileIndex = (ty + TILE_HALF) * TILE_DIMENTION + (tx + TILE_HALF);
				let index = offsets[tileIndex] + sizes[tileIndex];
				order[index] = i;
				sizes[tileIndex]++;
			}
		}

		for (let i = 0; i < constants.BOID_COUNT; ++i) {
			let fx = 0;
			let fy = 0;

			let svx = 0;
			let svy = 0;
			let sc = 0;

			let avx = 0;
			let avy = 0;
			let ac = 0;

			let cx = 0;
			let cy = 0;
			let cc = 0;

			let tx = Math.floor(x[i] / TILE_SIZE);
			let ty = Math.floor(y[i] / TILE_SIZE);

			for (let dyc = -1; dyc <= 1; ++dyc) {
				let nty = ty + dyc;
				if (nty < -TILE_HALF || nty >= TILE_HALF) continue;

				for (let dxc = -1; dxc <= 1; ++dxc) {
					let ntx = tx + dxc;
					if (ntx < -TILE_HALF || ntx >= TILE_HALF) continue;
					
					let idx = (nty + TILE_HALF) * TILE_DIMENTION + (ntx + TILE_HALF);

					let start = offsets[idx];
					let count = sizes[idx];

					for (let k = 0; k < count; ++k) {
						let j = order[start + k];

						if (i == j) continue;

						let dx = this.x[i] - this.x[j];
						let dy = this.y[i] - this.y[j];

						let distanceS = dx*dx+dy*dy;

						if (distanceS <= SD*SD) {
							let f = SF*SF / distanceS;

							svx += dx * f;
							svy += dy * f;
							sc++;
						}

						if (distanceS <= AD*AD) {
							let f = AF*AF / distanceS;

							avx += vx[j];
							avy += vy[j];
							ac++;
						}

						if (distanceS <= CD*CD) {
							let f = 1 / distanceS;

							cx += x[j] * f;
							cy += y[j] * f;
							cc++;
						}
					}
				}
			}

			if (sc > 0) {
				fx += svx / sc;
				fy += svy / sc;
			}

			if (ac > 0) {
				fx += avx / ac;
				fy += avy / ac;
			}

			if (cc > 0) {
				let xbar = cx/cc;
				let ybar = cy/cc;

				fx += (xbar - x[i]) * CF;
				fy += (ybar - y[i]) * CF;
			}



			// Shaping
			let dist = 0;
			let targetX = 0;
			let targetY = 0;
			let fastfactor = 1;
			if (i > constants.BOID_COUNT*31/32) {
				dist = treeSdf(x[i], y[i]);
				fastfactor = 2;
			} else if (i > constants.BOID_COUNT*6/8) {
				dist = potSdf(x[i], y[i]);
				targetY = -0.576;
			} else {
				dist = treeSdf(x[i], y[i]);
			}

			if (dist > 0) {
				let f = PF * dist;

				fx -= (x[i] - targetX) * f;
				fy -= (y[i] - targetY) * f;
			}


			vx[i] += fx;
			vy[i] += fy;

			// Normalise
			let ss = vx[i]*vx[i]+vy[i]*vy[i];
			if (ss >= VMAX*VMAX*fastfactor*fastfactor) {
				let s = Math.sqrt(ss);

				vx[i] *= VMAX*fastfactor / s;
				vy[i] *= VMAX*fastfactor / s;
			}

			x[i] += vx[i] * dt;
			y[i] += vy[i] * dt;
		}
	}
}

