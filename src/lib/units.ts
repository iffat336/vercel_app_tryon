const CM_PER_INCH = 2.54;

export function cmToInches(value: number) {
  return Number((value / CM_PER_INCH).toFixed(1));
}

export function inchesToCm(value: number) {
  return Number((value * CM_PER_INCH).toFixed(1));
}

export function cmToFeetAndInches(value: number) {
  const totalInches = value / CM_PER_INCH;
  const feet = Math.floor(totalInches / 12);
  const inches = Number((totalInches - feet * 12).toFixed(1));
  return { feet, inches };
}

export function feetAndInchesToCm(feet: number, inches: number) {
  return inchesToCm(feet * 12 + inches);
}
