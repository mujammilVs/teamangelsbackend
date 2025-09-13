
const monthLetters = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
];

const  generateReceiptCode = (date, seq) =>{
  const month = date.getMonth(); // 0-11
  const year = date.getFullYear().toString().slice(-2); // last 2 digits
  const formattedSeq = seq.toString().padStart(4, "0"); // make it 4 digits
  return `${year}${monthLetters[month]}-${formattedSeq}`;
}

 module.exports = generateReceiptCode;