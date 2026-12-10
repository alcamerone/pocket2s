import { basename } from "node:path";

// Next imports an SVG as { src }
const svgTransform = {
	process: (_source, filename) => ({ code: `module.exports = { src: ${JSON.stringify(basename(filename))} };` }),
};

export default svgTransform;
