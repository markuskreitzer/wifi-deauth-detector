const { test } = require('node:test');
const assert = require('node:assert/strict');
const { MongoClient } = require('mongodb');
const app = require('../app');

test('dashboard reads and sorts stored events before closing the connection', async (t) => {
    const calls = [];
    t.mock.method(MongoClient.prototype, 'connect', async () => calls.push('connect'));
    t.mock.method(MongoClient.prototype, 'db', () => ({
        collection: () => ({
            find: () => ({
                sort: (order) => {
                    assert.deepEqual(order, { timestamp: -1 });
                    return {
                        toArray: async () => {
                            calls.push('read');
                            return [];
                        }
                    };
                }
            })
        })
    }));
    t.mock.method(MongoClient.prototype, 'close', async () => calls.push('close'));

    const server = app.listen(0, '127.0.0.1');
    try {
        await new Promise((resolve, reject) => {
            server.once('listening', resolve);
            server.once('error', reject);
        });
        const response = await fetch(`http://127.0.0.1:${server.address().port}/dashboard`);
        assert.equal(response.status, 200);
        await response.text();
        assert.deepEqual(calls, ['connect', 'read', 'close']);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});
