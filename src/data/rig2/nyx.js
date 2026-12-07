// Сгенерировано: python tools/cut_hero2.py nyx. Не править руками — перезапустить команду.
export default {
 "id": "nyx",
 "archetype": "flyer",
 "S": 0.2,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "nyx_ref",
  "foot": [
   126.1,
   141.3
  ]
 },
 "draw": {
  "root": [
   "wingL",
   "wingR",
   "body"
  ]
 },
 "parts": {
  "body": {
   "texture": "nyx_body",
   "size": [
    119,
    153
   ],
   "box": [
    320,
    230,
    915,
    995
   ],
   "pivot": [
    62.1,
    95.3
   ],
   "parent": "root",
   "at": [
    0.0,
    0.0
   ]
  },
  "body_blink": {
   "texture": "nyx_body_blink",
   "size": [
    119,
    153
   ],
   "box": [
    320,
    230,
    915,
    995
   ],
   "pivot": [
    62.1,
    95.3
   ],
   "parent": "root",
   "at": [
    0.0,
    0.0
   ],
   "altOf": "body"
  },
  "wingR": {
   "texture": "nyx_wingR",
   "size": [
    112,
    110
   ],
   "box": [
    691,
    161,
    1253,
    709
   ],
   "pivot": [
    2.0,
    101.2
   ],
   "parent": "root",
   "at": [
    14.0,
    -8.0
   ]
  },
  "wingL": {
   "texture": "nyx_wingL",
   "size": [
    112,
    110
   ],
   "box": [
    10,
    161,
    572,
    709
   ],
   "pivot": [
    110.2,
    101.2
   ],
   "parent": "root",
   "at": [
    -14.0,
    -8.0
   ]
  }
 },
 "height": 151.2,
 "align": {
  "body_blink": {
   "to": "body",
   "dx": 0,
   "dy": 0,
   "diff": 4.96,
   "diff_best": 4.96
  }
 }
};
