// "node:path" is a built-in Node.js toolkit for working with file paths.
// The name "path" is what we use below to call its resolve() function.
// Node runs this config when Webpack starts, so no npm package is needed here.
import path from "node:path";

// Webpack calls this function and passes options from the terminal.
// npm run dev supplies "development". npm run build supplies "production".
// The first argument is available to us, but this project doesn't need it.
export default (_environment, { mode = "development" }) => ({
    mode,

    // Begin with our HTML file. Its script tag points to src/index.js.
    // Webpack then follows the imports in index.js to find the other files.
    entry: "./src/index.html",

    output: {
        // import.meta.dirname is the folder containing this config.
        // resolve() turns that folder plus "dist" into one full path.
        // It calculates the address. Webpack creates the folder during a build.
        path: path.resolve(import.meta.dirname, "dist"),

        // Generate JavaScript that the built HTML can load as a module.
        module: true,

        // Clear the old generated files before writing a fresh build.
        // Our handwritten files stay safe in src/, outside the output folder.
        clean: true,
    },

    // In development, browser errors can point back to your original source.
    // In production, we leave this development setting off.
    devtool: mode === "development" ? "eval-source-map" : false,

    devServer: {
        // Watch the HTML file so saving changes to the page shell reloads the preview.
        watchFiles: ["./src/index.html"],
    },
});