import { searchProperties } from "./services/property-search.service";

async function main() {
  const results = await searchProperties('Советский');
  console.log(`Найдено ${results.length} объектов:`);
  results.forEach(p => {
    console.log(`- ${p.title} (${p.price} руб.) [${p._source.source}]`);
  });
}

main();