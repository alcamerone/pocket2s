import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const nextConfig = createJestConfig({
	testEnvironment: "jsdom",
	collectCoverageFrom: ["app/{ControlBar,GameTable,Player}.tsx", "app/ui/*.tsx", "!app/ui/*.test.tsx"],
});

const jestConfig = async () => {
	const config = await nextConfig();
	// next/jest stubs every SVG with one object, which can't tell the cards apart
	delete config.moduleNameMapper["^.+\\.(svg)$"];
	config.transform = { "\\.svg$": "<rootDir>/jest.svg.mjs", ...config.transform };
	return config;
};

export default jestConfig;
