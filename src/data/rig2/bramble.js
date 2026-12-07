// Сгенерировано: python tools/cut_hero2.py bramble --in art_in/heroes/matched. Не править руками — перезапустить команду.
export default {
 "id": "bramble",
 "archetype": "quad",
 "S": 0.6,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "bramble_ref",
  "foot": [
   277.6,
   583.2
  ]
 },
 "draw": {
  "root": [
   "body"
  ],
  "body": [
   "self",
   "tail",
   "legHF_upper",
   "legFF_upper",
   "legHN_upper",
   "legFN_upper",
   "head"
  ],
  "legHF_upper": [
   "self",
   "legHF_lower"
  ],
  "legFF_upper": [
   "self",
   "legFF_lower"
  ],
  "legHN_upper": [
   "self",
   "legHN_lower"
  ],
  "legFN_upper": [
   "self",
   "legFN_lower"
  ]
 },
 "parts": {
  "body": {
   "texture": "bramble_body",
   "size": [
    479,
    353
   ],
   "box": [
    106,
    256,
    905,
    845
   ],
   "pivot": [
    113.4,
    291.6
   ],
   "parent": "root",
   "at": [
    -100.6,
    -138.0
   ]
  },
  "head": {
   "texture": "bramble_head",
   "size": [
    302,
    284
   ],
   "box": [
    446,
    257,
    950,
    730
   ],
   "pivot": [
    179.4,
    196.8
   ],
   "parent": "body",
   "at": [
    270.0,
    -94.2
   ]
  },
  "head_blink": {
   "texture": "bramble_head_blink",
   "size": [
    303,
    284
   ],
   "box": [
    445,
    256,
    950,
    730
   ],
   "pivot": [
    180.0,
    197.4
   ],
   "parent": "body",
   "at": [
    270.0,
    -94.2
   ],
   "altOf": "head"
  },
  "tail": {
   "texture": "bramble_tail",
   "size": [
    90,
    98
   ],
   "box": [
    95,
    459,
    245,
    622
   ],
   "pivot": [
    63.0,
    53.4
   ],
   "parent": "body",
   "at": [
    -57.0,
    -116.4
   ]
  },
  "legHF_upper": {
   "texture": "bramble_legHF_upper",
   "size": [
    107,
    84
   ],
   "box": [
    283,
    735,
    461,
    875
   ],
   "pivot": [
    53.4,
    22.2
   ],
   "parent": "body",
   "at": [
    46.2,
    18.0
   ]
  },
  "legHF_lower": {
   "texture": "bramble_legHF_lower",
   "size": [
    101,
    69
   ],
   "box": [
    294,
    829,
    463,
    944
   ],
   "pivot": [
    44.4,
    10.2
   ],
   "parent": "legHF_upper",
   "at": [
    -2.4,
    44.4
   ]
  },
  "legFF_upper": {
   "texture": "bramble_legFF_upper",
   "size": [
    115,
    75
   ],
   "box": [
    652,
    705,
    844,
    830
   ],
   "pivot": [
    66.0,
    18.0
   ],
   "parent": "body",
   "at": [
    280.2,
    -4.2
   ]
  },
  "legFF_lower": {
   "texture": "bramble_legFF_lower",
   "size": [
    126,
    109
   ],
   "box": [
    654,
    777,
    864,
    958
   ],
   "pivot": [
    62.4,
    11.4
   ],
   "parent": "legFF_upper",
   "at": [
    -2.4,
    36.6
   ]
  },
  "legHN_upper": {
   "texture": "bramble_legHN_upper",
   "size": [
    172,
    93
   ],
   "box": [
    87,
    668,
    374,
    823
   ],
   "pivot": [
    78.6,
    26.4
   ],
   "parent": "body",
   "at": [
    -46.2,
    -18.0
   ]
  },
  "legHN_lower": {
   "texture": "bramble_legHN_lower",
   "size": [
    160,
    115
   ],
   "box": [
    74,
    771,
    340,
    963
   ],
   "pivot": [
    66.6,
    10.2
   ],
   "parent": "legHN_upper",
   "at": [
    -19.8,
    45.6
   ]
  },
  "legFN_upper": {
   "texture": "bramble_legFN_upper",
   "size": [
    160,
    82
   ],
   "box": [
    409,
    680,
    675,
    816
   ],
   "pivot": [
    81.6,
    22.8
   ],
   "parent": "body",
   "at": [
    150.0,
    -14.4
   ]
  },
  "legFN_lower": {
   "texture": "bramble_legFN_lower",
   "size": [
    159,
    124
   ],
   "box": [
    412,
    770,
    677,
    976
   ],
   "pivot": [
    76.8,
    9.0
   ],
   "parent": "legFN_upper",
   "at": [
    -3.0,
    40.2
   ]
  }
 },
 "legs": {
  "HF": {
   "near": false,
   "hind": true
  },
  "FF": {
   "near": false,
   "hind": false
  },
  "HN": {
   "near": true,
   "hind": true
  },
  "FN": {
   "near": true,
   "hind": false
  }
 },
 "height": 427.2,
 "align": {
  "nolegs": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 2.89,
   "diff_best": 2.89,
   "fixed": false
  },
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 2.87,
   "diff_best": 2.87,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 5.1,
   "diff_best": 5.1,
   "fixed": false
  },
  "head": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 7.45,
   "diff_best": 7.45,
   "fixed": false
  },
  "head_blink": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 2.92,
   "diff_best": 2.92,
   "fixed": false
  },
  "tail": {
   "to": "pose",
   "dx": 0,
   "dy": 1,
   "diff": 27.16,
   "diff_best": 26.91,
   "fixed": false
  }
 }
};
