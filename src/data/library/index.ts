/** The larger passage library, one file per grade. */
import { GRADE_1 } from './grade1';
import { GRADE_2 } from './grade2';
import { GRADE_3 } from './grade3';
import { GRADE_4 } from './grade4';
import { GRADE_5 } from './grade5';

export const LIBRARY = [...GRADE_1, ...GRADE_2, ...GRADE_3, ...GRADE_4, ...GRADE_5];
