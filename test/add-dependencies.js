import path from 'node:path';
import fs, {promises as fsPromises} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {pick} from 'filter-anything';
import {temporaryDirectory} from 'tempy';
import {readPackage, readPackageSync} from 'read-pkg';
import {
	writePackage,
	writePackageSync,
	addPackageDependencies,
	addPackageDependenciesSync,
} from '../index.js';

const fixture = {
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

const emptyPropertyFixture = {
	foo: true,
	dependencies: {},
	devDependencies: {},
	optionalDependencies: {},
	peerDependencies: {},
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

test('async', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, fixture);
	await addPackageDependencies(temporary, addFixture.dependencies);
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.ok(packageJson.foo);

	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
});

test('async - multiple types', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, fixture);
	await addPackageDependencies(temporary, addFixture);
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'baz', 'foo']);
});

test('async - two types', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, fixture);
	await addPackageDependencies(temporary, pick(addFixture, ['dependencies', 'devDependencies']));
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
});

test('async - two types with empty', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, pick(fixture, ['foo', 'scripts', 'dependencies', 'devDependencies']));
	await addPackageDependencies(temporary, pick(addFixture, ['dependencies', 'devDependencies']));
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
	assert.ok(!packageJson.optionalDependencies);
	assert.ok(!packageJson.peerDependencies);
});

test('async - overwrite dependency', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, fixture);
	await addPackageDependencies(temporary, {bar: '2.0.0'});
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'foo']);
	assert.equal(packageJson.dependencies.bar, '2.0.0');
});

test('async - allow not removing empty dependency properties', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, emptyPropertyFixture, {normalize: false});
	await addPackageDependencies(temporary, pick(addFixture, ['dependencies', 'devDependencies']), {normalize: false});
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['baz']);
	assert.ok(packageJson.optionalDependencies);
	assert.ok(packageJson.peerDependencies);
});

test('async - create package.json if one does not exist', async () => {
	const temporary = temporaryDirectory();
	await addPackageDependencies(temporary, addFixture);
	const {
		dependencies,
		devDependencies,
		optionalDependencies,
		peerDependencies,
		...rest
	} = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(Object.keys(dependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(devDependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(optionalDependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(peerDependencies), ['baz']);
	assert.equal(Object.keys(rest).length, 0, 'package.json had additional fields!');
});

test('sync', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, fixture);
	addPackageDependenciesSync(temporary, addFixture.dependencies);
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.ok(packageJson.foo);

	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
});

test('sync - multiple types', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, fixture);
	addPackageDependenciesSync(temporary, addFixture);
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'baz', 'foo']);
});

test('sync - two types', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, fixture);
	addPackageDependenciesSync(temporary, pick(addFixture, ['dependencies', 'devDependencies']));
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
});

test('sync - two types with empty', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, pick(fixture, ['foo', 'scripts', 'dependencies', 'devDependencies']));
	addPackageDependenciesSync(temporary, pick(addFixture, ['dependencies', 'devDependencies']));
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'baz', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'baz', 'foo']);
	assert.ok(!packageJson.optionalDependencies);
	assert.ok(!packageJson.peerDependencies);
});

test('sync - overwrite dependency', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, fixture);
	addPackageDependenciesSync(temporary, {bar: '2.0.0'});
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'foo']);
	assert.equal(packageJson.dependencies.bar, '2.0.0');
});

test('sync - allow not removing empty dependency properties', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, emptyPropertyFixture, {normalize: false});
	addPackageDependenciesSync(temporary, pick(addFixture, ['dependencies', 'devDependencies']), {normalize: false});
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['baz']);
	assert.ok(packageJson.optionalDependencies);
	assert.ok(packageJson.peerDependencies);
});

test('sync - create package.json if one does not exist', () => {
	const temporary = temporaryDirectory();
	addPackageDependenciesSync(temporary, addFixture);
	const {
		dependencies,
		devDependencies,
		optionalDependencies,
		peerDependencies,
		...rest
	} = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(Object.keys(dependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(devDependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(optionalDependencies), ['baz']);
	assert.deepStrictEqual(Object.keys(peerDependencies), ['baz']);
	assert.equal(Object.keys(rest).length, 0, 'package.json had additional fields!');
});

const missingEndingBraceFixture = '{"name": "foo", "dependencies": {"bar": "1.0.0"}';

test('async - invalid package.json', async () => {
	const temporary = temporaryDirectory();
	await fsPromises.writeFile(path.join(temporary, 'package.json'), missingEndingBraceFixture);

	await assert.rejects(
		addPackageDependencies(temporary, addFixture.dependencies),
		{name: 'JSONError'},
	);
});

test('sync - invalid package.json', () => {
	const temporary = temporaryDirectory();
	fs.writeFileSync(path.join(temporary, 'package.json'), missingEndingBraceFixture);

	assert.throws(
		() => addPackageDependenciesSync(temporary, addFixture.dependencies),
		{name: 'JSONError'},
	);
});
