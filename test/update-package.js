import path from 'node:path';
import fs, {promises as fsPromises} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {temporaryDirectory} from 'tempy';
import {readPackage, readPackageSync} from 'read-pkg';
import {
	writePackage,
	writePackageSync,
	updatePackage,
	updatePackageSync,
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

	await writePackage(temporary, {name: 'foo', version: '1.0.0'});
	await updatePackage(temporary, {version: '2.0.0', license: 'MIT'});

	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, {
		name: 'foo',
		version: '2.0.0',
		license: 'MIT',
	});
});

test('async - create package.json if one does not exist', async () => {
	const temporary = temporaryDirectory();

	await updatePackage(temporary, {name: 'foo', version: '1.0.0'});
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, {
		name: 'foo',
		version: '1.0.0',
	});
});

test('async - merge dependencies', async () => {
	const temporary = temporaryDirectory();

	await updatePackage(temporary, {
		name: 'foo',
		dependencies: {
			foo: '1.0.0',
			bar: '1.0.0',
		},
	});

	await updatePackage(temporary, {
		dependencies: {
			foo: '2.0.0',
			baz: '1.0.0',
		},
		devDependencies: {
			foobar: '1.0.0',
		},
	});

	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, {
		name: 'foo',
		dependencies: {
			foo: '2.0.0',
			bar: '1.0.0',
			baz: '1.0.0',
		},
		devDependencies: {
			foobar: '1.0.0',
		},
	});
});

test('async - removes empty dependency properties by default', async () => {
	const temporary = temporaryDirectory();

	await updatePackage(temporary, emptyPropertyFixture);
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.ok(!packageJson.dependencies);
	assert.ok(!packageJson.devDependencies);
	assert.ok(!packageJson.optionalDependencies);
	assert.ok(!packageJson.peerDependencies);
});

test('async - allow not removing empty dependency properties', async () => {
	const temporary = temporaryDirectory();

	await updatePackage(temporary, emptyPropertyFixture, {normalize: false});
	const packageJson = await readPackage({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, emptyPropertyFixture);
});

test('async - detect tab indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	await writePackage(temporary, {foo: true, bar: true}, {indent: '\t'});
	await updatePackage(temporary, {foo: false, foobar: true});

	assert.equal(
		await fsPromises.readFile(temporary, 'utf8'),
		'{\n\t"foo": false,\n\t"bar": true,\n\t"foobar": true\n}\n',
	);
});

test('async - detect 2 spaces indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	await writePackage(temporary, {foo: true, bar: true}, {indent: 2});
	await updatePackage(temporary, {foo: false, foobar: true});

	assert.equal(
		await fsPromises.readFile(temporary, 'utf8'),
		'{\n  "foo": false,\n  "bar": true,\n  "foobar": true\n}\n',
	);
});

test('async - invalid package.json should throw', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await fsPromises.writeFile(temporary, missingEndingBraceFixture);

	await assert.rejects(
		updatePackage(temporary, {version: '1.0.0'}),
		{name: 'JSONError'},
	);
});

test('sync', () => {
	const temporary = temporaryDirectory();

	writePackageSync(temporary, {name: 'foo', version: '1.0.0'});
	updatePackageSync(temporary, {version: '2.0.0', license: 'MIT'});

	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, {
		name: 'foo',
		version: '2.0.0',
		license: 'MIT',
	});
});

test('sync - create package.json if one does not exist', () => {
	const temporary = temporaryDirectory();

	updatePackageSync(temporary, {name: 'foo', version: '1.0.0'});
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, {
		name: 'foo',
		version: '1.0.0',
	});
});

test('sync - merge dependencies', () => {
	const temporary = temporaryDirectory();

	writePackageSync(temporary, {
		name: 'foo',
		dependencies: {
			foo: '1.0.0',
			bar: '1.0.0',
		},
	});

	updatePackageSync(temporary, {
		dependencies: {
			foo: '2.0.0',
			baz: '1.0.0',
		},
		devDependencies: {
			foobar: '1.0.0',
		},
	});

	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, {
		name: 'foo',
		dependencies: {
			foo: '2.0.0',
			bar: '1.0.0',
			baz: '1.0.0',
		},
		devDependencies: {
			foobar: '1.0.0',
		},
	});
});

test('sync - removes empty dependency properties by default', () => {
	const temporary = temporaryDirectory();

	updatePackageSync(temporary, emptyPropertyFixture);
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.ok(packageJson.foo);
	assert.ok(!packageJson.dependencies);
	assert.ok(!packageJson.devDependencies);
	assert.ok(!packageJson.optionalDependencies);
	assert.ok(!packageJson.peerDependencies);
});

test('sync - allow not removing empty dependency properties', () => {
	const temporary = temporaryDirectory();

	updatePackageSync(temporary, emptyPropertyFixture, {normalize: false});
	const packageJson = readPackageSync({cwd: temporary, normalize: false});

	assert.deepStrictEqual(packageJson, emptyPropertyFixture);
});

test('sync - detect tab indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	writePackageSync(temporary, {foo: true, bar: true}, {indent: '\t'});
	updatePackageSync(temporary, {foo: false, foobar: true});

	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n\t"foo": false,\n\t"bar": true,\n\t"foobar": true\n}\n',
	);
});

test('sync - detect 2 spaces indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');

	writePackageSync(temporary, {foo: true, bar: true}, {indent: 2});
	updatePackageSync(temporary, {foo: false, foobar: true});

	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "foo": false,\n  "bar": true,\n  "foobar": true\n}\n',
	);
});

test('sync - invalid package.json should throw', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, missingEndingBraceFixture);

	assert.throws(
		() => updatePackageSync(temporary, {version: '1.0.0'}),
		{name: 'JSONError'},
	);
});

test('async - empty package.json gets tab indentation by default', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	await updatePackage(temporary, {name: 'test', version: '1.0.0'});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n\t"name": "test",\n\t"version": "1.0.0"\n}',
	);
});

test('sync - empty package.json gets tab indentation by default', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	updatePackageSync(temporary, {name: 'test', version: '1.0.0'});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n\t"name": "test",\n\t"version": "1.0.0"\n}',
	);
});

test('async - can override default tab with 2-space indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	await updatePackage(temporary, {name: 'test', version: '1.0.0'}, {indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "name": "test",\n  "version": "1.0.0"\n}',
	);
});

test('sync - can override default tab with 2-space indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	updatePackageSync(temporary, {name: 'test', version: '1.0.0'}, {indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "name": "test",\n  "version": "1.0.0"\n}',
	);
});

test('async - detectIndent: false allows enforcing indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await writePackage(temporary, {foo: true}, {indent: '\t'});
	await updatePackage(temporary, {bar: true}, {detectIndent: false, indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "foo": true,\n  "bar": true\n}\n',
	);
});

test('sync - detectIndent: false allows enforcing indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	writePackageSync(temporary, {foo: true}, {indent: '\t'});
	updatePackageSync(temporary, {bar: true}, {detectIndent: false, indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "foo": true,\n  "bar": true\n}\n',
	);
});
