// Сгенерировано: python tools/cut_hero2.py vaelion. Не править руками — перезапустить команду.
export default {
 "id": "vaelion",
 "S": 0.44,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "vaelion_ref",
  "foot": [
   227.3,
   645.9
  ]
 },
 "draw": {
  "root": [
   "cape",
   "hair_back",
   "legR_thigh",
   "legL_thigh",
   "skirt",
   "torso"
  ],
  "legR_thigh": [
   "self",
   "legR_shin"
  ],
  "legL_thigh": [
   "self",
   "legL_shin"
  ],
  "torso": [
   "self",
   "armR_upper",
   "padR",
   "armL_upper",
   "padL",
   "head",
   "collar"
  ],
  "armR_upper": [
   "armR_fore",
   "self"
  ],
  "armL_upper": [
   "armL_fore",
   "self"
  ],
  "armR_fore": [
   "armR_hand",
   "self"
  ],
  "armL_fore": [
   "armL_hand",
   "self"
  ],
  "head": [
   "self",
   "crown"
  ]
 },
 "parts": {
  "armL_upper": {
   "texture": "vaelion_armL_upper",
   "size": [
    80,
    104
   ],
   "box": [
    218,
    588,
    399,
    825
   ],
   "pivot": [
    48.3,
    29.0
   ],
   "parent": "torso",
   "at": [
    -92.7,
    -50.2
   ]
  },
  "padL": {
   "texture": "vaelion_padL",
   "size": [
    81,
    84
   ],
   "box": [
    189,
    512,
    374,
    702
   ],
   "pivot": [
    61.1,
    62.5
   ],
   "parent": "torso",
   "at": [
    -92.7,
    -50.2
   ]
  },
  "armL_fore": {
   "texture": "vaelion_armL_fore",
   "size": [
    50,
    57
   ],
   "box": [
    227,
    736,
    340,
    865
   ],
   "pivot": [
    31.6,
    17.8
   ],
   "parent": "armL_upper",
   "at": [
    -12.8,
    53.9
   ]
  },
  "armL_hand": {
   "texture": "vaelion_armL_hand",
   "size": [
    48,
    40
   ],
   "box": [
    199,
    886,
    308,
    976
   ],
   "pivot": [
    26.0,
    4.4
   ],
   "parent": "armL_fore",
   "at": [
    -17.9,
    52.6
   ]
  },
  "armL_hand_open": {
   "texture": "vaelion_armL_hand_open",
   "size": [
    44,
    40
   ],
   "box": [
    199,
    885,
    300,
    977
   ],
   "pivot": [
    26.0,
    4.9
   ],
   "parent": "armL_fore",
   "at": [
    -17.9,
    52.6
   ],
   "altOf": "armL_hand"
  },
  "armR_upper": {
   "texture": "vaelion_armR_upper",
   "size": [
    78,
    122
   ],
   "box": [
    643,
    593,
    821,
    870
   ],
   "pivot": [
    32.2,
    27.5
   ],
   "parent": "torso",
   "at": [
    78.1,
    -49.5
   ]
  },
  "padR": {
   "texture": "vaelion_padR",
   "size": [
    72,
    80
   ],
   "box": [
    647,
    517,
    811,
    699
   ],
   "pivot": [
    30.4,
    60.9
   ],
   "parent": "torso",
   "at": [
    78.1,
    -49.5
   ]
  },
  "armR_fore": {
   "texture": "vaelion_armR_fore",
   "size": [
    61,
    85
   ],
   "box": [
    687,
    690,
    826,
    883
   ],
   "pivot": [
    30.1,
    31.0
   ],
   "parent": "armR_upper",
   "at": [
    17.3,
    46.2
   ]
  },
  "armR_hand": {
   "texture": "vaelion_armR_hand",
   "size": [
    44,
    37
   ],
   "box": [
    762,
    892,
    862,
    975
   ],
   "pivot": [
    20.5,
    3.9
   ],
   "parent": "armR_fore",
   "at": [
    23.3,
    61.8
   ]
  },
  "armR_hand_open": {
   "texture": "vaelion_armR_hand_open",
   "size": [
    44,
    49
   ],
   "box": [
    762,
    892,
    862,
    1004
   ],
   "pivot": [
    20.5,
    3.9
   ],
   "parent": "armR_fore",
   "at": [
    23.3,
    61.8
   ],
   "altOf": "armR_hand"
  },
  "legL_thigh": {
   "texture": "vaelion_legL_thigh",
   "size": [
    8,
    8
   ],
   "box": [
    364,
    991,
    383,
    1010
   ],
   "pivot": [
    4.0,
    4.0
   ],
   "parent": "root",
   "at": [
    -63.1,
    -205.9
   ]
  },
  "legL_shin": {
   "texture": "vaelion_legL_shin",
   "size": [
    62,
    110
   ],
   "box": [
    286,
    1226,
    426,
    1475
   ],
   "pivot": [
    38.3,
    21.6
   ],
   "parent": "legL_thigh",
   "at": [
    0.0,
    121.0
   ]
  },
  "legR_thigh": {
   "texture": "vaelion_legR_thigh",
   "size": [
    8,
    7
   ],
   "box": [
    622,
    992,
    640,
    1009
   ],
   "pivot": [
    3.7,
    3.5
   ],
   "parent": "root",
   "at": [
    50.2,
    -205.9
   ]
  },
  "legR_shin": {
   "texture": "vaelion_legR_shin",
   "size": [
    76,
    110
   ],
   "box": [
    575,
    1226,
    748,
    1476
   ],
   "pivot": [
    24.4,
    21.6
   ],
   "parent": "legR_thigh",
   "at": [
    0.0,
    121.0
   ]
  },
  "skirt": {
   "texture": "vaelion_skirt",
   "size": [
    266,
    273
   ],
   "box": [
    219,
    725,
    823,
    1345
   ],
   "pivot": [
    140.6,
    18.9
   ],
   "parent": "root",
   "at": [
    9.7,
    -308.0
   ]
  },
  "torso": {
   "texture": "vaelion_torso",
   "size": [
    274,
    166
   ],
   "box": [
    189,
    394,
    811,
    771
   ],
   "pivot": [
    153.8,
    164.6
   ],
   "parent": "root",
   "at": [
    9.7,
    -308.0
   ]
  },
  "head": {
   "texture": "vaelion_head",
   "size": [
    199,
    194
   ],
   "box": [
    245,
    70,
    698,
    510
   ],
   "pivot": [
    138.6,
    177.8
   ],
   "parent": "torso",
   "at": [
    9.5,
    -129.4
   ]
  },
  "head_blink": {
   "texture": "vaelion_head_blink",
   "size": [
    199,
    194
   ],
   "box": [
    245,
    70,
    698,
    510
   ],
   "pivot": [
    138.6,
    177.8
   ],
   "parent": "torso",
   "at": [
    9.5,
    -129.4
   ],
   "altOf": "head"
  },
  "head_hurt": {
   "texture": "vaelion_head_hurt",
   "size": [
    199,
    194
   ],
   "box": [
    245,
    70,
    698,
    510
   ],
   "pivot": [
    138.6,
    177.8
   ],
   "parent": "torso",
   "at": [
    9.5,
    -129.4
   ],
   "altOf": "head"
  },
  "head_joy": {
   "texture": "vaelion_head_joy",
   "size": [
    200,
    193
   ],
   "box": [
    245,
    70,
    699,
    509
   ],
   "pivot": [
    138.6,
    177.8
   ],
   "parent": "torso",
   "at": [
    9.5,
    -129.4
   ],
   "altOf": "head"
  },
  "collar": {
   "texture": "vaelion_collar",
   "size": [
    99,
    37
   ],
   "box": [
    431,
    438,
    657,
    523
   ],
   "pivot": [
    56.8,
    15.8
   ],
   "parent": "torso",
   "at": [
    9.5,
    -129.4
   ]
  },
  "cape": {
   "texture": "vaelion_cape",
   "size": [
    375,
    401
   ],
   "box": [
    54,
    478,
    906,
    1389
   ],
   "pivot": [
    213.2,
    127.6
   ],
   "parent": "root",
   "at": [
    9.7,
    -308.0
   ]
  },
  "hair_back": {
   "texture": "vaelion_hair_back",
   "size": [
    188,
    532
   ],
   "box": [
    163,
    76,
    590,
    1286
   ],
   "pivot": [
    174.7,
    175.1
   ],
   "parent": "root",
   "at": [
    19.1,
    -437.4
   ]
  },
  "crown": {
   "texture": "vaelion_crown",
   "size": [
    134,
    81
   ],
   "box": [
    288,
    -133,
    592,
    52
   ],
   "pivot": [
    66.9,
    40.8
   ],
   "parent": "head",
   "at": [
    -52.8,
    -226.2
   ]
  },
  "sword": {
   "texture": "vaelion_sword",
   "size": [
    70,
    266
   ],
   "box": [
    390,
    154,
    550,
    758
   ],
   "pivot": [
    35.1,
    196.3
   ],
   "parent": "torso",
   "at": [
    -30.1,
    -73.9
   ]
  }
 },
 "lengths": {
  "upper": 52.4,
  "fore": 60.8,
  "thigh": 121.0,
  "shin": 84.9
 },
 "height": 613.4,
 "align": {
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 4.31,
   "diff_best": 4.31,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 27.53,
   "diff_best": 27.53,
   "fixed": false
  },
  "head": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 4.25,
   "diff_best": 4.25,
   "fixed": false
  },
  "head_blink": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 3.13,
   "diff_best": 3.13,
   "fixed": false
  },
  "head_hurt": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 3.58,
   "diff_best": 3.58,
   "fixed": false
  },
  "head_joy": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 3.05,
   "diff_best": 3.05,
   "fixed": false
  },
  "open_hands": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 10.1,
   "diff_best": 10.1,
   "fixed": false
  },
  "hair_back": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 29.57,
   "diff_best": 29.57,
   "fixed": false
  }
 },
 "fan": {
  "angles": [
   -64,
   -33,
   0,
   33,
   64
  ],
  "dist": [
   74.8,
   88.0,
   48.4,
   88.0,
   74.8
  ]
 }
};
