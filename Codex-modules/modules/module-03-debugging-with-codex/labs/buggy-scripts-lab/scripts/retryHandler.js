const parsedRetries = Number(process.argv[2]);
const maxRetries = Number.isInteger(parsedRetries) && parsedRetries >= 0 ? parsedRetries : 3;
const windows = new Array(maxRetries).fill(1000);
console.log("Retry windows:", windows);
