export type GenderType = 'male' | 'female';

export interface LpuHostelOption {
  id: string;
  label: string;
  gender: GenderType | 'all';
}

export const LPU_HOSTELS: LpuHostelOption[] = [
  { id: 'BH-1', label: 'Boys Hostel 1 (BH-1)', gender: 'male' },
  { id: 'BH-2', label: 'Boys Hostel 2 (BH-2)', gender: 'male' },
  { id: 'BH-3', label: 'Boys Hostel 3 (BH-3)', gender: 'male' },
  { id: 'BH-4', label: 'Boys Hostel 4 (BH-4)', gender: 'male' },
  { id: 'BH-5', label: 'Boys Hostel 5 (BH-5)', gender: 'male' },
  { id: 'BH-6', label: 'Boys Hostel 6 (BH-6)', gender: 'male' },
  { id: 'BH-7', label: 'Boys Hostel 7 (BH-7)', gender: 'male' },
  { id: 'BH-8', label: 'Boys Hostel 8 (BH-8)', gender: 'male' },
  { id: 'BH-9', label: 'Boys Hostel 9 (BH-9)', gender: 'male' },
  { id: 'GH-1', label: 'Girls Hostel 1 (GH-1)', gender: 'female' },
  { id: 'GH-2', label: 'Girls Hostel 2 (GH-2)', gender: 'female' },
  { id: 'GH-3', label: 'Girls Hostel 3 (GH-3)', gender: 'female' },
  { id: 'GH-4', label: 'Girls Hostel 4 (GH-4)', gender: 'female' },
  { id: 'GH-5', label: 'Girls Hostel 5 (GH-5)', gender: 'female' },
  { id: 'GH-6', label: 'Girls Hostel 6 (GH-6)', gender: 'female' },
  { id: 'Apartments', label: 'University Apartments', gender: 'all' },
  { id: 'Day Scholar', label: 'Day Scholar', gender: 'all' },
];

export function getHostelsForGender(gender: GenderType): LpuHostelOption[] {
  return LPU_HOSTELS.filter((h) => h.gender === gender || h.gender === 'all');
}

export const LPU_MESSES: string[] = [
  'Hostel In-House Mess',
  'Central Mess · North',
  'Central Mess · South',
  'Mess 1',
  'Mess 2',
  'Mess 3',
  'Mess 4',
  'A La Carte / Special',
];
