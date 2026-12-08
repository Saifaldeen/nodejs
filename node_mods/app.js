 
async function loadData() {
  console.log("1. Starting...");
  
  // 'await' pauses ONLY loadData() here without freezing the rest of your app
  const response = await fetch('https://dummyjson.com/products');
  const data = await response.json();
  
  console.log(`3. Data arrived: ${data.products[0].title}`);
  console.log(`3. Data arrived: ${data.products[0].description}`);
  
}

loadData();
console.log("2. App keeps running immediately while fetch waits!");