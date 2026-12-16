import test from 'node:test';
import assert from 'node:assert/strict';
import {extractPeople,extractIdentitySegments,peopleToText,idChecksumOk} from './extract.mjs';
import {staggerPeopleItems} from './assign.mjs';

const A='11010519491231002X';
const B='440524188001010014';

test('extracts labelled name and IDs into alternating independent lines',()=>{
 const rows=extractPeople(`订单内容：姓名：张三，身份证号：${A}\n联系人 李四 / 证件号码 ${B}`);
 assert.deepEqual(rows.map(r=>[r.name,r.id,r.selected]),[['张三',A,true],['李四',B,true]]);
 assert.equal(peopleToText(rows),`张三\n${A}\n李四\n${B}`);
});

test('supports ID first and name first records',()=>{
 const rows=extractPeople(`${A} 张三\n李四 ${B}`);
 assert.deepEqual(rows.map(r=>r.name),['张三','李四']);
 assert.ok(rows.every(r=>r.selected));
});

test('preserves duplicate IDs as separate detected rows but deselects duplicate pair',()=>{
 const rows=extractPeople(`张三 ${A}\n张三 ${A}`);
 assert.equal(rows.length,2);assert.equal(rows[0].selected,true);assert.equal(rows[1].selected,false);assert.equal(rows[1].duplicate,true);
});

test('does not silently pair unrelated note text as a name',()=>{
 const rows=extractPeople(`备注：明天登记\n${A}\n姓名：李四 身份证：${B}`);
 assert.equal(rows[0].name,'');assert.equal(rows[0].selected,false);assert.equal(rows[1].name,'李四');
});

test('rejects selected incomplete results',()=>{
 assert.throws(()=>peopleToText([{name:'',id:A,selected:true}]));
 assert.throws(()=>peopleToText([{name:'张三',id:'123',selected:true}]));
});

test('splits blank-line separated ticket identity groups into single, double and multi-person segments',()=>{
 const C='32031119770706001X';
 const D='510105196611080014';
 const E='130503196704010016';
 const segments=extractIdentitySegments(`张三 ${A}\n\n李四 ${B}\n王五 ${C}\n\n赵六 ${D}\n钱七 ${E}\n孙八 ${A}`);
 assert.deepEqual(segments.map(segment=>[segment.label,segment.people.length]),[['单人信息',1],['双人信息',2],['3 人信息',3]]);
 assert.equal(peopleToText(segments[1].people),`李四\n${B}\n王五\n${C}`);
});

test('recognizes ticket-specific 观演人/实名人 labels and checks 18-digit checksum',()=>{
 const rows=extractPeople(`观演人1：张三 ${A}\n实名人2: 李四 110105194912310021`);
 assert.equal(rows[0].name,'张三');
 assert.equal(rows[0].checksumOk,true);
 assert.equal(rows[1].name,'李四');
 assert.equal(rows[1].checksumOk,false);
 assert.match(rows[1].reason,/校验位存疑/);
 assert.equal(idChecksumOk(A),true);
 assert.equal(idChecksumOk('110105194912310021'),false);
});

test('staggerPeopleItems rotates person pairs cyclically across devices without dropping or mutating entries',()=>{
 const two=['张三',A,'李四',B];
 assert.deepEqual(staggerPeopleItems(two,0),['张三',A,'李四',B]);
 assert.deepEqual(staggerPeopleItems(two,1),['李四',B,'张三',A]);
 assert.deepEqual(staggerPeopleItems(two,2),['张三',A,'李四',B]);
 const three=['张三',A,'李四',B,'王五','32031119770706001X'];
 assert.deepEqual(staggerPeopleItems(three,1),['李四',B,'王五','32031119770706001X','张三',A]);
 assert.deepEqual(staggerPeopleItems(three,2),['王五','32031119770706001X','张三',A,'李四',B]);
 assert.deepEqual(staggerPeopleItems(['张三',A],1),['张三',A]);
 assert.deepEqual(staggerPeopleItems(['单条',A,'多余'],1),['单条',A,'多余']);
});
