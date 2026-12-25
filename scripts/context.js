
export class Context {
	constructor() {
		this.canvas = document.getElementById("canvas");
		this.gl = canvas.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true });
		if (!this.gl) {
			throw new Error("WebGL2 not supported in this browser.");
		}

		this.width = 0;
		this.height = 0;

		const resize = () => {
			const dpr = window.devicePixelRatio || 1;
			const w = Math.round(this.canvas.clientWidth * dpr);
			const h = Math.round(this.canvas.clientHeight * dpr);

			if (this.canvas.width != w || this.canvas.height != h) {
				this.canvas.width = w;
				this.canvas.height = h;
				this.gl.viewport(0, 0, w, h);
				this.width = w;
				this.height = h;
			}
		}

		this.resizeObserver = new ResizeObserver(resize);
		this.resizeObserver.observe(this.canvas);
		resize();
	}


}

