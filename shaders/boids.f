#version 300 es
precision mediump float;

uniform vec3 uColour;
out vec4 finalColour;
in vec4 outColour;

void main() {
	finalColour = outColour;
}
