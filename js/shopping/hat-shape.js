// Older purchases have shape 'hat' regardless of the cut. Product names
// are stored with the item, so the same variant survives reloading a save.
export function hatShape(name = '') {
  if (/바이저|visor/i.test(name)) return 'sunvisor';
  if (/버킷|버켓|버캣|bucket|카모플라주 햇/i.test(name)) return 'bucket';
  return 'hat';
}
