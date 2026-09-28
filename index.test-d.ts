import {expectTypeOf} from 'nz';
import {
	writePackage,
	writePackageSync,
	updatePackage,
	updatePackageSync,
	addPackageDependencies,
	addPackageDependenciesSync,
	removePackageDependencies,
	removePackageDependenciesSync,
} from './index.js';

expectTypeOf(writePackage('package.json', {version: 1})).toBe<Promise<void>>();
expectTypeOf(writePackage('package.json', {version: '1.0.0'})).toBe<Promise<void>>();
expectTypeOf(writePackage('package.json', {version: 1})).toBe<Promise<void>>();
expectTypeOf(writePackage('package.json', {version: 1}, {normalize: false})).toBe<Promise<void>>();
expectTypeOf(writePackage('package.json', {version: 1}, {indent: 2})).toBe<Promise<void>>();
expectTypeOf(writePackage({version: 1})).toBe<Promise<void>>();
expectTypeOf(writePackage({version: 1}, {normalize: false})).toBe<Promise<void>>();
expectTypeOf(writePackage({version: 1}, {indent: 2})).toBe<Promise<void>>();

expectTypeOf(writePackageSync('package.json', {version: 1})).toBe<void>();
expectTypeOf(writePackageSync('package.json', {version: '1.0.0'})).toBe<void>();
expectTypeOf(writePackageSync('package.json', {version: 1}, {normalize: false})).toBe<void>();
expectTypeOf(writePackageSync('package.json', {version: 1}, {indent: 2})).toBe<void>();
expectTypeOf(writePackageSync({version: 1})).toBe<void>();
expectTypeOf(writePackageSync({version: 1}, {normalize: false})).toBe<void>();
expectTypeOf(writePackageSync({version: 1}, {indent: 2})).toBe<void>();

expectTypeOf(updatePackage('package.json', {version: 1})).toBe<Promise<void>>();
expectTypeOf(updatePackage('package.json', {version: '1.0.0'})).toBe<Promise<void>>();
expectTypeOf(updatePackage('package.json', {version: 1}, {normalize: false})).toBe<Promise<void>>();
expectTypeOf(updatePackage('package.json', {version: 1}, {indent: 2})).toBe<Promise<void>>();
expectTypeOf(updatePackage({version: 1})).toBe<Promise<void>>();
expectTypeOf(updatePackage({version: 1}, {normalize: false})).toBe<Promise<void>>();
expectTypeOf(updatePackage({version: 1}, {indent: 2})).toBe<Promise<void>>();

expectTypeOf(updatePackageSync('package.json', {version: 1})).toBe<void>();
expectTypeOf(updatePackageSync('package.json', {version: '1.0.0'})).toBe<void>();
expectTypeOf(updatePackageSync('package.json', {version: 1}, {normalize: false})).toBe<void>();
expectTypeOf(updatePackageSync('package.json', {version: 1}, {indent: 2})).toBe<void>();
expectTypeOf(updatePackageSync({version: 1})).toBe<void>();
expectTypeOf(updatePackageSync({version: 1}, {normalize: false})).toBe<void>();
expectTypeOf(updatePackageSync({version: 1}, {indent: 2})).toBe<void>();

expectTypeOf(addPackageDependencies('package.json', {foo: '1.0.0'})).toBe<Promise<void>>();
expectTypeOf(addPackageDependencies('package.json', {dependencies: {foo: '1.0.0'}, devDependencies: {bar: '1.0.0'}})).toBe<Promise<void>>();
expectTypeOf(addPackageDependencies('package.json', {foo: '1.0.0'}, {normalize: false})).toBe<Promise<void>>();
expectTypeOf(addPackageDependencies('package.json', {foo: '1.0.0'}, {indent: 2})).toBe<Promise<void>>();
expectTypeOf(addPackageDependencies({foo: '1.0.0'})).toBe<Promise<void>>();
expectTypeOf(addPackageDependencies({dependencies: {foo: '1.0.0'}, devDependencies: {bar: '1.0.0'}})).toBe<Promise<void>>();
expectTypeOf(addPackageDependencies({foo: '1.0.0'}, {normalize: false})).toBe<Promise<void>>();
expectTypeOf(addPackageDependencies({foo: '1.0.0'}, {indent: 2})).toBe<Promise<void>>();

expectTypeOf(addPackageDependenciesSync('package.json', {foo: '1.0.0'})).toBe<void>();
expectTypeOf(addPackageDependenciesSync('package.json', {dependencies: {foo: '1.0.0'}, devDependencies: {bar: '1.0.0'}})).toBe<void>();
expectTypeOf(addPackageDependenciesSync('package.json', {foo: '1.0.0'}, {normalize: false})).toBe<void>();
expectTypeOf(addPackageDependenciesSync('package.json', {foo: '1.0.0'}, {indent: 2})).toBe<void>();
expectTypeOf(addPackageDependenciesSync({foo: '1.0.0'})).toBe<void>();
expectTypeOf(addPackageDependenciesSync({dependencies: {foo: '1.0.0'}, devDependencies: {bar: '1.0.0'}})).toBe<void>();
expectTypeOf(addPackageDependenciesSync({foo: '1.0.0'}, {normalize: false})).toBe<void>();
expectTypeOf(addPackageDependenciesSync({foo: '1.0.0'}, {indent: 2})).toBe<void>();

expectTypeOf(removePackageDependencies('package.json', ['foo'])).toBe<Promise<void>>();
expectTypeOf(removePackageDependencies('package.json', {dependencies: ['foo'], devDependencies: ['bar']})).toBe<Promise<void>>();
expectTypeOf(removePackageDependencies('package.json', ['foo'], {normalize: false})).toBe<Promise<void>>();
expectTypeOf(removePackageDependencies('package.json', ['foo'], {indent: 2})).toBe<Promise<void>>();
expectTypeOf(removePackageDependencies(['foo'])).toBe<Promise<void>>();
expectTypeOf(removePackageDependencies({dependencies: ['foo'], devDependencies: ['bar']})).toBe<Promise<void>>();
expectTypeOf(removePackageDependencies(['foo'], {normalize: false})).toBe<Promise<void>>();
expectTypeOf(removePackageDependencies(['foo'], {indent: 2})).toBe<Promise<void>>();

expectTypeOf(removePackageDependenciesSync('package.json', ['foo'])).toBe<void>();
expectTypeOf(removePackageDependenciesSync('package.json', {dependencies: ['foo'], devDependencies: ['bar']})).toBe<void>();
expectTypeOf(removePackageDependenciesSync('package.json', ['foo'], {normalize: false})).toBe<void>();
expectTypeOf(removePackageDependenciesSync('package.json', ['foo'], {indent: 2})).toBe<void>();
expectTypeOf(removePackageDependenciesSync(['foo'])).toBe<void>();
expectTypeOf(removePackageDependenciesSync({dependencies: ['foo'], devDependencies: ['bar']})).toBe<void>();
expectTypeOf(removePackageDependenciesSync(['foo'], {normalize: false})).toBe<void>();
expectTypeOf(removePackageDependenciesSync(['foo'], {indent: 2})).toBe<void>();
