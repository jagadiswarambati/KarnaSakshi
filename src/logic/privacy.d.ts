export function canDisclose(flags: {
  privateMode: boolean;
  showFigures: boolean;
}): boolean;

export function disclosureFlipUtterance(
  prevCan: boolean,
  nextCan: boolean,
  engineStateName: string
): 'nahi' | null;
