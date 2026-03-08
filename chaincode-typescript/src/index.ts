/*
 * SPDX-License-Identifier: Apache-2.0
 */

import {type Contract} from 'fabric-contract-api';
import { ExampleContract } from './contract/example';

export const contracts: typeof Contract[] = [ExampleContract];
