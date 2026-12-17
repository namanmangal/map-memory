import type { DatasetConfig } from './types'
import canada from './canada'
import india from './india'
import mexico from './mexico'
import usStates from './us-states'

/**
 * Every map the app can teach, in the order of the map picker; the first opens by default. Configs are
 * tiny; the shapes and place data load lazily when a dataset is opened.
 */
export const DATASETS: DatasetConfig[] = [usStates, canada, mexico, india]
