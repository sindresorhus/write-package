import path from 'node:path';
import fs, {promises as fsPromises} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {omit, pick} from 'filter-anything';
import {temporaryDirectory} from 'tempy';
import {readPackage, readPackageSync} from 'read-pkg';
import {
	removePackageDependencies,
	removePackageDependenciesSync,
	writePackage,
	writePackageSync,
} from '../index.js';

const emptyPropertyFixture = {
	foo: true,
	dependencies: {},
	devDependencies: {},
	optionalDependencies: {},
	peerDependencies: {},
};

const missingEndingBraceFixture = '{"name": "foo", "dependencies": {"bar": "1.0.0"}';

test('async', async () => {
	const temporary = temporaryDirectory();

	await writePackage(temporary, {name: 'foo', dependencies: {foo: '1.0.0'}});
	await removePackageDependencies(temporary, ['foo']);

	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, {name: 'foo'});
});

test('async - multiple types', async () => {
	const temporary = temporaryDirectory();

	const fixture = {
		name: 'foo',
		dependencies: {foo: '1.0.0'},
		devDependencies: {bar: '1.0.0', baz: '1.0.0'},
		peerDependencies: {foobar: '1.0.0'},
	};

	await writePackage(temporary, fixture);

	await removePackageDependencies(temporary, ['foo']);
	let packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, omit(fixture, ['dependencies']));

	await removePackageDependencies(temporary, {devDependencies: ['bar']});
	packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, omit(fixture, ['dependencies', 'devDependencies.bar']));
});

test('async - multiple types with multiple dependencies', async () => {
	const temporary = temporaryDirectory();

	const fixture = {
		name: 'foo',
		dependencies: {foo: '1.0.0', bar: '1.0.0', baz: '1.0.0'},
		devDependencies: {foobar: '1.0.0', foobaz: '1.0.0'},
	};

	await writePackage(temporary, fixture);

	await removePackageDependencies(temporary, {dependencies: ['foo', 'bar'], devDependencies: ['foobar', 'foobaz']});
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, pick(fixture, ['name', 'dependencies.baz']));
});

test('async - should not throw if package.json does not exist', async () => {
	const temporary = temporaryDirectory();
	await removePackageDependencies(temporary, ['foo']);
	assert.equal(fs.existsSync(path.join(temporary, 'package.json')), false);
});

test('async - removing non-existent dependencies should not throw', async () => {
	const temporary = temporaryDirectory();
	const fixture = {name: 'foo', dependencies: {foo: '1.0.0'}};

	await writePackage(temporary, fixture);
	await removePackageDependencies(temporary, ['bar', 'baz', 'foobar']);

	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, fixture);
});

test('async - removes empty dependency properties by default', async () => {
	const temporary = temporaryDirectory();

	await writePackage(temporary, emptyPropertyFixture, {normalize: false});
	await removePackageDependencies(temporary, []);

	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, {foo: true});
});

test('async - allow not removing empty dependency properties', async () => {
	const temporary = temporaryDirectory();

	await writePackage(temporary, emptyPropertyFixture, {normalize: false});
	await removePackageDependencies(temporary, [], {normalize: false});

	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, emptyPropertyFixture);
});

test('async - detect tab indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	await writePackage(temporary, {name: 'foo', dependencies: {foo: '1.0.0'}}, {indent: '\t'});
	await removePackageDependencies(temporary, ['foo']);

	assert.equal(
		await fsPromises.readFile(temporary, 'utf8'),
		'{\n\t"name": "foo"\n}\n',
	);
});

test('async - detect 2 spaces indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	await writePackage(temporary, {name: 'foo', dependencies: {foo: '1.0.0'}}, {indent: 2});
	await removePackageDependencies(temporary, ['foo']);

	assert.equal(
		await fsPromises.readFile(temporary, 'utf8'),
		'{\n  "name": "foo"\n}\n',
	);
});

test('async - invalid package.json should throw', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await fsPromises.writeFile(temporary, missingEndingBraceFixture);

	await assert.rejects(
		removePackageDependencies(temporary, ['bar']),
		{name: 'JSONError'},
	);
});

test('sync', () => {
	const temporary = temporaryDirectory();

	writePackageSync(temporary, {name: 'foo', dependencies: {foo: '1.0.0'}});
	removePackageDependenciesSync(temporary, ['foo']);

	const packageJson = readPackageSync({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, {name: 'foo'});
});

test('sync - multiple types', () => {
	const temporary = temporaryDirectory();

	const fixture = {
		name: 'foo',
		dependencies: {foo: '1.0.0'},
		devDependencies: {bar: '1.0.0', baz: '1.0.0'},
		peerDependencies: {foobar: '1.0.0'},
	};

	writePackageSync(temporary, fixture);

	removePackageDependenciesSync(temporary, ['foo']);
	let packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, omit(fixture, ['dependencies']));

	removePackageDependenciesSync(temporary, {devDependencies: ['bar']});
	packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, omit(fixture, ['dependencies', 'devDependencies.bar']));
});

test('sync - multiple types with multiple dependencies', () => {
	const temporary = temporaryDirectory();

	const fixture = {
		name: 'foo',
		dependencies: {foo: '1.0.0', bar: '1.0.0', baz: '1.0.0'},
		devDependencies: {foobar: '1.0.0', foobaz: '1.0.0'},
	};

	writePackageSync(temporary, fixture);

	removePackageDependenciesSync(temporary, {dependencies: ['foo', 'bar'], devDependencies: ['foobar', 'foobaz']});
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, pick(fixture, ['name', 'dependencies.baz']));
});

test('sync - should not throw if package.json does not exist', () => {
	const temporary = temporaryDirectory();
	removePackageDependenciesSync(temporary, ['foo']);
	assert.equal(fs.existsSync(path.join(temporary, 'package.json')), false);
});

test('sync - removing non-existent dependencies should not throw', () => {
	const temporary = temporaryDirectory();
	const fixture = {name: 'foo', dependencies: {foo: '1.0.0'}};

	writePackageSync(temporary, fixture);
	removePackageDependenciesSync(temporary, ['bar', 'baz', 'foobar']);

	const packageJson = readPackageSync({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, fixture);
});

test('sync - removes empty dependency properties by default', () => {
	const temporary = temporaryDirectory();

	writePackageSync(temporary, emptyPropertyFixture, {normalize: false});
	removePackageDependenciesSync(temporary, []);

	const packageJson = readPackageSync({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, {foo: true});
});

test('sync - allow not removing empty dependency properties', () => {
	const temporary = temporaryDirectory();

	writePackageSync(temporary, emptyPropertyFixture, {normalize: false});
	removePackageDependenciesSync(temporary, [], {normalize: false});

	const packageJson = readPackageSync({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, emptyPropertyFixture);
});

test('sync - detect tab indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	writePackageSync(temporary, {name: 'foo', dependencies: {foo: '1.0.0'}}, {indent: '\t'});
	removePackageDependenciesSync(temporary, ['foo']);

	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n\t"name": "foo"\n}\n',
	);
});

test('sync - detect 2 spaces indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	writePackageSync(temporary, {name: 'foo', dependencies: {foo: '1.0.0'}}, {indent: 2});
	removePackageDependenciesSync(temporary, ['foo']);

	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "name": "foo"\n}\n',
	);
});

test('sync - invalid package.json should throw', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, missingEndingBraceFixture);

	assert.throws(
		() => removePackageDependenciesSync(temporary, ['bar']),
		{name: 'JSONError'},
	);
});

test('async - a package.json with no dependencies key', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, {name: 'x'});

	// Removing a dependency that cannot be there is a no-op, not a crash.
	await removePackageDependencies(temporary, ['foo']);
	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.deepStrictEqual(packageJson, {name: 'x'});

	await removePackageDependencies(temporary, {devDependencies: ['foo']});
	assert.deepStrictEqual(await readPackage({cwd: temporary, normalize: false}), {name: 'x'});
});

test('sync - a package.json with no dependencies key', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, {name: 'x'});

	removePackageDependenciesSync(temporary, ['foo']);
	assert.deepStrictEqual(readPackageSync({cwd: temporary, normalize: false}), {name: 'x'});

	removePackageDependenciesSync(temporary, {devDependencies: ['foo']});
	assert.deepStrictEqual(readPackageSync({cwd: temporary, normalize: false}), {name: 'x'});
});
