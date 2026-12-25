#version 300 es
precision mediump float;

uniform vec3 uFade;
out vec4 outColour;

void main() {
      outColour = vec4(uFade, 1.0);
}
