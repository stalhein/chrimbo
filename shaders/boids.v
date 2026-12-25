#version 300 es
precision highp float;

layout(location = 0) in vec2 aQuadPos;

layout(location = 1) in float aPosX;
layout(location = 2) in float aPosY;
layout(location = 3) in uint aColour;

uniform vec2 uResolution;
uniform float uHalfSpan;
uniform float uSize;

vec4 colours[3] = vec4[3](
	vec4(0.000, 0.502, 0.000, 0.000),
	vec4(0.698, 0.133, 0.133, 0.000),
	vec4(0.831, 0.686, 0.216, 0.000)
);

out vec4 outColour;

void main() {
	float aspect = uResolution.x / max(uResolution.y, 1.0);

	vec2 scale = aspect >= 1.0
		? vec2(uHalfSpan / aspect, uHalfSpan)
		: vec2(uHalfSpan, uHalfSpan * aspect);

	vec2 centre = vec2(aPosX, aPosY) * scale;
	vec2 offset = aQuadPos * uSize * scale;

	gl_Position = vec4(centre + offset, 0.0, 1.0);
	outColour = colours[aColour];
}
