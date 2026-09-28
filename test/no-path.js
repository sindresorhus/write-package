import test from 'node:test';
import assert from 'node:assert/strict';
import esmock from 'esmock';
import {temporaryDirectory} from 'tempy';
import {readPackage} from 'read-pkg';
import {writePackage} from '../index.js';

/**
Load the package with `node:path` stubbed, so the no-path form of each function writes into a temporary directory the test created, instead of the current working directory.

@param {object} options - The fixture to write first, and the assertions to run against the loaded module.
@param {object} [options.fixture] - Written to the temporary directory before the module is loaded.
@param {(helpers: {testedModule: typeof import('../index.js'), getPackageJson: () => Promise<object>}) => Promise<void>} options.assertions - Reads the package.json the call under test produced.
*/
const verifyPackage = async ({fixture, assertions}) => {
	const temporaryDirectory_ = temporaryDirectory();

	if (fixture) {
		await writePackage(temporaryDirectory_, fixture);
	}

	const testedModule = await esmock('../index.js', {}, {
		'node:path': {join: () => `${temporaryDirectory_}/package.json`},
	});

	const getPackageJson = async () => readPackage({cwd: temporaryDirectory_, normalize: false});
	await assertions({testedModule, getPackageJson});
};

const writeFixture = {
	foo: true,
	scripts: {
		b: '1',
		a: '1',
	},
	dependencies: {
		foo: '1.0.0',
		bar: '1.0.0',
	},
	devDependencies: {
		foo: '1.0.0',
		bar: '1.0.0',
	},
	optionalDependencies: {
		foo: '1.0.0',
		bar: '1.0.0',
	},
	peerDependencies: {
		foo: '1.0.0',
		bar: '1.0.0',
	},
};

const addFixture = {
	dependencies: {
		baz: '1.0.0',
	},
	devDependencies: {
		baz: '1.0.0',
	},
	optionalDependencies: {
		baz: '1.0.0',
	},
	peerDependencies: {
		baz: '1.0.0',
	},
};

test('async - writePackage', async () => {
	await verifyPackage({
		async assertions({testedModule: {writePackage: writePackageNoPath}, getPackageJson}) {
			await writePackageNoPath(writeFixture);
			const packageJson = await getPackageJson();

			assert.ok(packageJson.foo);
			assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
			assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
		},
	});
});

test('async - updatePackage', async () => {
	await verifyPackage({
		fixture: {name: 'foo', version: '1.0.0'},
		async assertions({testedModule: {updatePackage}, getPackageJson}) {
			await updatePackage({version: '2.0.0', license: 'MIT'});
			const packageJson = await getPackageJson();

			assert.deepStrictEqual(packageJson, {
				name: 'foo',
				version: '2.0.0',
				license: 'MIT',
			});
		},
	});
});

test('async - addPackageDependencies', async () => {
	await verifyPackage({
		fixture: writeFixture,
		async assertions({testedModule: {addPackageDependencies}, getPackageJson}) {
			await addPackageDependencies(addFixture);
			const packageJson = await getPackageJson();

			assert.ok(packageJson.foo);
			assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
			assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'baz', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'baz', 'foo']);
		},
	});
});

test('async - addPackageDependencies with a single dependency type', async () => {
	await verifyPackage({
		fixture: writeFixture,
		async assertions({testedModule: {addPackageDependencies}, getPackageJson}) {
			// The one argument form with several types takes the spread branch, which is why the
			// test above passed. A single type took the other branch, where the arguments were
			// never shifted, so the dependency object was written as the package content.
			await addPackageDependencies({baz: '1.0.0'});
			const packageJson = await getPackageJson();

			assert.ok(packageJson.foo);
			assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'foo']);
		},
	});
});

test('async - removePackageDependencies', async () => {
	await verifyPackage({
		fixture: writeFixture,
		async assertions({testedModule: {removePackageDependencies}, getPackageJson}) {
			await removePackageDependencies({
				dependencies: ['foo'],
				devDependencies: ['bar'],
				optionalDependencies: ['foo'],
				peerDependencies: ['bar'],
			});
			const packageJson = await getPackageJson();

			assert.ok(packageJson.foo);
			assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
			assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar']);
			assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['foo']);
			assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar']);
			assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['foo']);
		},
	});
});

test('sync - writePackage', async () => {
	await verifyPackage({
		async assertions({testedModule: {writePackageSync}, getPackageJson}) {
			writePackageSync(writeFixture);
			const packageJson = await getPackageJson();

			assert.ok(packageJson.foo);
			assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
			assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
		},
	});
});

test('sync - updatePackage', async () => {
	await verifyPackage({
		fixture: {name: 'foo', version: '1.0.0'},
		async assertions({testedModule: {updatePackageSync}, getPackageJson}) {
			updatePackageSync({version: '2.0.0', license: 'MIT'});
			const packageJson = await getPackageJson();

			assert.deepStrictEqual(packageJson, {
				name: 'foo',
				version: '2.0.0',
				license: 'MIT',
			});
		},
	});
});

test('sync - addPackageDependencies', async () => {
	await verifyPackage({
		fixture: writeFixture,
		async assertions({testedModule: {addPackageDependenciesSync}, getPackageJson}) {
			addPackageDependenciesSync(addFixture);
			const packageJson = await getPackageJson();

			assert.ok(packageJson.foo);
			assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
			assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'baz', 'foo']);
			assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'baz', 'foo']);
		},
	});
});

test('sync - removePackageDependencies', async () => {
	await verifyPackage({
		fixture: writeFixture,
		async assertions({testedModule: {removePackageDependenciesSync}, getPackageJson}) {
			removePackageDependenciesSync({
				dependencies: ['foo'],
				devDependencies: ['bar'],
				optionalDependencies: ['foo'],
				peerDependencies: ['bar'],
			});
			const packageJson = await getPackageJson();

			assert.ok(packageJson.foo);
			assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
			assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar']);
			assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['foo']);
			assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar']);
			assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['foo']);
		},
	});
});
