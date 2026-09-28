import fs, {promises as fsPromises} from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {temporaryDirectory} from 'tempy';
import {readPackage, readPackageSync} from 'read-pkg';
import {writeJsonFile} from 'write-json-file';
import {writePackage, writePackageSync} from '../index.js';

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

test('async', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, fixture);
	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
});

test('sync', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, fixture);
	const packageJson = readPackageSync({cwd: temporary, normalize: false});
	assert.ok(packageJson.foo);
	assert.deepStrictEqual(Object.keys(packageJson.scripts), ['b', 'a']);
	assert.deepStrictEqual(Object.keys(packageJson.dependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.devDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.optionalDependencies), ['bar', 'foo']);
	assert.deepStrictEqual(Object.keys(packageJson.peerDependencies), ['bar', 'foo']);
});

const emptyPropertyFixture = {
	foo: true,
	dependencies: {},
	devDependencies: {},
	optionalDependencies: {},
	peerDependencies: {},
};

test('async - removes empty dependency properties by default', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, emptyPropertyFixture);
	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.ok(packageJson.foo);
	assert.ok(!packageJson.dependencies);
	assert.ok(!packageJson.devDependencies);
	assert.ok(!packageJson.optionalDependencies);
	assert.ok(!packageJson.peerDependencies);
});

test('sync - removes empty dependency properties by default', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, emptyPropertyFixture);
	const packageJson = readPackageSync({cwd: temporary, normalize: false});
	assert.ok(packageJson.foo);
	assert.ok(!packageJson.dependencies);
	assert.ok(!packageJson.devDependencies);
	assert.ok(!packageJson.optionalDependencies);
	assert.ok(!packageJson.peerDependencies);
});

test('async - allow not removing empty dependency properties', async () => {
	const temporary = temporaryDirectory();
	await writePackage(temporary, emptyPropertyFixture, {normalize: false});
	const packageJson = await readPackage({cwd: temporary, normalize: false});
	assert.ok(packageJson.foo);
	assert.ok(packageJson.dependencies);
	assert.ok(packageJson.devDependencies);
	assert.ok(packageJson.optionalDependencies);
	assert.ok(packageJson.peerDependencies);
});

test('sync - allow not removing empty dependency properties', () => {
	const temporary = temporaryDirectory();
	writePackageSync(temporary, emptyPropertyFixture, {normalize: false});
	const packageJson = readPackageSync({cwd: temporary, normalize: false});
	assert.ok(packageJson.foo);
	assert.ok(packageJson.dependencies);
	assert.ok(packageJson.devDependencies);
	assert.ok(packageJson.optionalDependencies);
	assert.ok(packageJson.peerDependencies);
});

test('async - detect tab indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await writeJsonFile(temporary, {foo: true}, {indent: '\t'});
	await writePackage(temporary, {foo: true, bar: true, foobar: true});
	assert.equal(
		await fsPromises.readFile(temporary, 'utf8'),
		'{\n\t"foo": true,\n\t"bar": true,\n\t"foobar": true\n}\n',
	);
});

test('sync - detect tab indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await writeJsonFile(temporary, {foo: true}, {indent: '\t'});
	writePackageSync(temporary, {foo: true, bar: true, foobar: true});
	assert.equal(
		await fsPromises.readFile(temporary, 'utf8'),
		'{\n\t"foo": true,\n\t"bar": true,\n\t"foobar": true\n}\n',
	);
});

test('async - detect 2 spaces indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await writeJsonFile(temporary, {foo: true}, {indent: 2});
	await writePackage(temporary, {foo: true, bar: true, foobar: true});
	assert.equal(
		await fsPromises.readFile(temporary, 'utf8'),
		'{\n  "foo": true,\n  "bar": true,\n  "foobar": true\n}\n',
	);
});

test('sync - detect 2 spaces indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await writeJsonFile(temporary, {foo: true}, {indent: 2});
	writePackageSync(temporary, {foo: true, bar: true, foobar: true});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "foo": true,\n  "bar": true,\n  "foobar": true\n}\n',
	);
});

test('async - empty package.json gets tab indentation by default', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	await writePackage(temporary, {name: 'test', version: '1.0.0'});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n\t"name": "test",\n\t"version": "1.0.0"\n}',
	);
});

test('sync - empty package.json gets tab indentation by default', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	writePackageSync(temporary, {name: 'test', version: '1.0.0'});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n\t"name": "test",\n\t"version": "1.0.0"\n}',
	);
});

test('async - can override default tab with 2-space indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	await writePackage(temporary, {name: 'test', version: '1.0.0'}, {indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "name": "test",\n  "version": "1.0.0"\n}',
	);
});

test('sync - can override default tab with 2-space indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{}');
	writePackageSync(temporary, {name: 'test', version: '1.0.0'}, {indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "name": "test",\n  "version": "1.0.0"\n}',
	);
});

test('async - detectIndent: false allows enforcing indent', async () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	await writeJsonFile(temporary, {foo: true}, {indent: '\t'});
	await writePackage(temporary, {name: 'test', version: '1.0.0'}, {detectIndent: false, indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "name": "test",\n  "version": "1.0.0"\n}\n',
	);
});

test('sync - detectIndent: false allows enforcing indent', () => {
	const temporary = path.join(temporaryDirectory(), 'package.json');
	fs.writeFileSync(temporary, '{\n\t"foo": true\n}');
	writePackageSync(temporary, {name: 'test', version: '1.0.0'}, {detectIndent: false, indent: 2});
	assert.equal(
		fs.readFileSync(temporary, 'utf8'),
		'{\n  "name": "test",\n  "version": "1.0.0"\n}',
	);
});
