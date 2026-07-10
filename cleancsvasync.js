const fs = require('fs/promises');
const path = require('path');
const Papa = require('papaparse');
const EXTENSION = '.csv';
const COLUMNS_TO_REMOVE = 2;

// Složky s CSV soubory
const inputDir = './csv-input'; // Složka se vstupními CSV
const outputDir = './csv-output'; // Složka pro upravené CSV

/**
 * Zpracuje jeden CSV soubor asynchronně: načte ho, odstraní první dva sloupce
 * a výsledek uloží do výstupní složky.
 * @param {string} inputDir - Cesta ke složce se vstupními CSV soubory.
 * @param {string} outputDir - Cesta ke složce pro upravené CSV soubory.
 * @param {string} file - Název zpracovávaného souboru.
 * @returns {Promise<void>}
 */
async function processCsvFile(inputDir, outputDir, file) {
  if (!file || typeof file !== 'string') {
    throw new Error('Neplatný název souboru');
  }

  const filePath = path.join(inputDir, file);
  const outputFilePath = path.join(outputDir, `upraveno_${file}`);

  try {
    const csvFile = await fs.readFile(filePath, 'utf8');
    const parsedData = Papa.parse(csvFile, { header: false }).data; // header:false = zachová všechna data jako pole

    const upraveneData = parsedData.map((row) => row.slice(COLUMNS_TO_REMOVE));
    const csvOutput = Papa.unparse(upraveneData);

    await fs.writeFile(outputFilePath, csvOutput);
    console.log(`Upravené CSV bylo uloženo jako: ${outputFilePath}`);
  } catch (err) {
    console.error(`Chyba při zpracování souboru ${file}:`, err.message);
  }
}

/**
 * Zajistí existenci výstupní složky a asynchronně zpracuje všechny CSV soubory
 * ve vstupní složce paralelně, aby se neblokoval hlavní thread.
 * @param {string} inputDir - Cesta ke složce se vstupními CSV soubory.
 * @param {string} outputDir - Cesta ke složce pro upravené CSV soubory.
 * @returns {Promise<void>}
 */
async function cleanAllCsvFiles(inputDir, outputDir) {
  if (!inputDir || !outputDir) {
    throw new Error('Vstupní a výstupní složka musí být zadány');
  }

  await fs.mkdir(outputDir, { recursive: true });

  const files = await fs.readdir(inputDir);
  const csvFiles = files.filter((file) => path.extname(file) === EXTENSION);

  await Promise.all(csvFiles.map((file) => processCsvFile(inputDir, outputDir, file)));

  console.log('Úprava všech CSV byla dokončena');
}

cleanAllCsvFiles(inputDir, outputDir).catch((err) => {
  console.error('Chyba při čtení složky:', err.message);
});
