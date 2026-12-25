import { Context } from "./context.js";
import { Shader } from "./shader.js";
import * as constants from "./constants.js";
import { Simulation } from "./update.js";


function setupGPUQuad(gl, xBuffer, yBuffer, cBuffer) {
	const vao = gl.createVertexArray();
	gl.bindVertexArray(vao);

	const vertices = new Float32Array([
		-0.5, -0.5,
		 0.5, -0.5,
		 0.5,  0.5,
		-0.5, -0.5,
		 0.5,  0.5,
		-0.5,  0.5
	]);

	const vbo = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
	gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	// X
	gl.bindBuffer(gl.ARRAY_BUFFER, xBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, constants.BOID_COUNT * Float32Array.BYTES_PER_ELEMENT, gl.DYNAMIC_DRAW);
	gl.enableVertexAttribArray(1);
	gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
	gl.vertexAttribDivisor(1, 1);

	// Y
	gl.bindBuffer(gl.ARRAY_BUFFER, yBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, constants.BOID_COUNT * Float32Array.BYTES_PER_ELEMENT, gl.DYNAMIC_DRAW);
	gl.enableVertexAttribArray(2);
	gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
	gl.vertexAttribDivisor(2, 1);


	// Colour
	gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, constants.BOID_COUNT * Uint32Array.BYTES_PER_ELEMENT, gl.DYNAMIC_DRAW);
	gl.enableVertexAttribArray(3);
	gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_INT, 0, 0);
	gl.vertexAttribDivisor(3, 1);

	gl.bindVertexArray(null);
	gl.bindBuffer(gl.ARRAY_BUFFER, null);
	return vao;
}

function createFullscreenVAO(gl) {
	const vao = gl.createVertexArray();
	gl.bindVertexArray(vao);

	const vertices = new Float32Array([
		-1, -1,
		 1, -1,
		 1,  1,
		-1, -1,
		 1,  1,
		-1,  1
	]);

	const buffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	gl.bindVertexArray(null);
	gl.bindBuffer(gl.ARRAY_BUFFER, null);
	return vao;
}

async function main() {
	const ctx = new Context();
	const gl = ctx.gl;

	const shader = await Shader.create(gl, "shaders/boids.v", "shaders/boids.f");
	if (!shader) return;

	const xBuffer = gl.createBuffer();
	const yBuffer = gl.createBuffer();
	const cBuffer = gl.createBuffer();
	const vao = setupGPUQuad(gl, xBuffer, yBuffer, cBuffer);

	const boids = new Simulation();

	gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
	gl.bufferSubData(gl.ARRAY_BUFFER, 0, boids.colour);


	// Fading
	const fadeShader = await Shader.create(gl, "shaders/fade.v", "shaders/fade.f");

	const fadeVao = createFullscreenVAO(gl);

	gl.clearColor(0.07, 0.08, 0.11, 1);
	gl.clear(gl.COLOR_BUFFER_BIT);

	let lastTime = performance.now();

	function frame(now) {
		const dt = Math.min((now - lastTime) / 1000, 0.05);
		lastTime = now;

		console.log(1 / dt);

		boids.update(dt, boids);

		gl.bindBuffer(gl.ARRAY_BUFFER, xBuffer);
		gl.bufferSubData(gl.ARRAY_BUFFER, 0, boids.x);

		gl.bindBuffer(gl.ARRAY_BUFFER, yBuffer);
		gl.bufferSubData(gl.ARRAY_BUFFER, 0, boids.y);
		gl.bindBuffer(gl.ARRAY_BUFFER, null);

		// Fade
		gl.enable(gl.BLEND);
		gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT);
		gl.blendFunc(gl.ONE, gl.ONE);

		fadeShader.use(gl);
		fadeShader.setVec3(gl, "uFade", 0.05, 0.05, 0.05);

		gl.bindVertexArray(fadeVao);
		gl.drawArrays(gl.TRIANGLES, 0, 6);
		gl.bindVertexArray(null);

		gl.disable(gl.BLEND);

		// Boids
		shader.use(gl);
		shader.setVec2(gl, "uResolution", ctx.width, ctx.height);
		shader.setFloat(gl, "uSize", constants.BOID_SIZE);
		shader.setFloat(gl, "uHalfSpan", 1.0);
		shader.setVec3(gl, "uColour", 0.0, 0.502, 0.0);

		gl.bindVertexArray(vao);
		gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, constants.BOID_COUNT);
		gl.bindVertexArray(null);

		requestAnimationFrame(frame);
	}

	requestAnimationFrame(frame);
}

main();
