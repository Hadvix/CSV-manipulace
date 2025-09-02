const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');
const EXTENSION = '.csv';

// Složky s CSV soubory
const inputDir = './csv-input'; // Složka se vstupními CSV
const outputDir = './csv-output'; // Složka pro upravené CSV

// Zajistí, že výstupní složka existuje
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Získá seznam všech CSV souborů ve složce
fs.readdir(inputDir, (err, files) => {
  if (err) {
    console.error('Chyba při čtení složky:', err);
    return;
  }

  files
    .filter((file) => path.extname(file) === EXTENSION) // Filtrovat pouze soubory s konkrétní příponou
    .forEach((file) => {
      const filePath = path.join(inputDir, file);
      const outputFilePath = path.join(outputDir, `upraveno_${file}`);

      // Načtení CSV souboru
      const csvFile = fs.readFileSync(filePath, 'utf8');
      const parsedData = Papa.parse(csvFile, { header: false }).data; // header:false = zachová všechna data jako pole

      // Odstranění prvních dvou sloupců
      const upraveneData = parsedData.map((row) => row.slice(2));

      // Převod zpět do CSV
      const csvOutput = Papa.unparse(upraveneData);

      // Uložení nového CSV souboru
      fs.writeFileSync(outputFilePath, csvOutput);
      console.log(`Upravené CSV bylo uloženo jako: ${outputFilePath}`);
    });

  console.log('Úprava všech CSV byla dokončena');
});
