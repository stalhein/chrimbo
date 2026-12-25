
export class Shader {
	constructor(programme) {
		this.programme = programme;
		this.uniformLocations = new Map();
	}

	static async create(gl, vPath, fPath) {
		try {
			const [vSource, fSource] = await Promise.all([
				fetch(vPath).then(res => {
					if (!res.ok) throw new Error(`Failed to load vertex shader at ${vPath}.`);
					return res.text();
				}),
				fetch(fPath).then(res => {
					if (!res.ok) throw new Error(`Failed to load fragment shader at ${fPath}.`);
					return res.text();
				})
			]);

			return Shader.createProgramme(gl, vSource, fSource);
		} catch (err) {
			console.error("Shader loading error: ", err);
			return null;
		}
	}

	static createProgramme(gl, vSource, fSource) {
		const v = Shader.compile(gl, gl.VERTEX_SHADER, vSource);
		const f = Shader.compile(gl, gl.FRAGMENT_SHADER, fSource);

		const programme = gl.createProgram();
		gl.attachShader(programme, v);
		gl.attachShader(programme, f);
		gl.linkProgram(programme);

		if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) {
			const info = gl.getProgramInfoLog(programme);
			gl.deleteProgram(programme);
			throw new Error(`Shader programme linking error: ${info}.`);
		}
		
		gl.deleteShader(v);
		gl.deleteShader(f);

		return new Shader(programme);
	}

	static compile(gl, type, source) {
		const shader = gl.createShader(type);
		gl.shaderSource(shader, source);
		gl.compileShader(shader);

		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
			const info = gl.getShaderInfoLog(shader);
			gl.deleteShader(shader);
			const typeName = type == gl.VERTEX_SHADER ? "Vertex" : "Fragment";
			throw new Error(`${typeName} shader compilation error: ${info}.`);
		}
		return shader;
	}

	use(gl) {
		gl.useProgram(this.programme);
	}

	getUniformLocation(gl, name) {
		if (!this.uniformLocations.has(name)) {
			this.uniformLocations.set(name, gl.getUniformLocation(this.programme, name));
		}
		return this.uniformLocations.get(name);
	}

	setFloat(gl, name, value) {
		gl.uniform1f(this.getUniformLocation(gl, name), value);
	}

	setInt(gl, name, value) {
		gl.uniform1i(this.getUniformLocation(gl, name), value);
	}

	setVec2(gl, name, x, y) {
		gl.uniform2f(this.getUniformLocation(gl, name), x, y);
	}

	setVec3(gl, name, x, y, z) {
		gl.uniform3f(this.getUniformLocation(gl, name), x, y, z);
	}
}
