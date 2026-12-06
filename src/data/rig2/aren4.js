// Сгенерировано: python tools/cut_hero2.py aren4. Не править руками — перезапустить команду.
export default {
 "id": "aren4",
 "S": 0.44,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "aren4_ref",
  "foot": [
   239.1,
   656.9
  ]
 },
 "draw": {
  "root": [
   "legR_thigh",
   "legL_thigh",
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
   "self",
   "armR_fore"
  ],
  "armL_upper": [
   "self",
   "armL_fore"
  ],
  "armR_fore": [
   "armR_hand",
   "self"
  ],
  "armL_fore": [
   "armL_hand",
   "self"
  ]
 },
 "parts": {
  "armL_upper": {
   "texture": "aren4_armL_upper",
   "size": [
    76,
    95
   ],
   "box": [
    283,
    569,
    455,
    784
   ],
   "pivot": [
    51.1,
    25.1
   ],
   "parent": "torso",
   "at": [
    -59.5,
    -194.4
   ]
  },
  "padL": {
   "texture": "aren4_padL",
   "size": [
    60,
    66
   ],
   "box": [
    297,
    514,
    434,
    664
   ],
   "pivot": [
    45.0,
    49.3
   ],
   "parent": "torso",
   "at": [
    -59.5,
    -194.4
   ]
  },
  "armL_fore": {
   "texture": "aren4_armL_fore",
   "size": [
    91,
    86
   ],
   "box": [
    212,
    700,
    418,
    895
   ],
   "pivot": [
    59.6,
    7.8
   ],
   "parent": "armL_upper",
   "at": [
    -22.8,
    40.3
   ]
  },
  "armL_hand": {
   "texture": "aren4_armL_hand",
   "size": [
    61,
    73
   ],
   "box": [
    189,
    828,
    327,
    995
   ],
   "pivot": [
    35.2,
    23.2
   ],
   "parent": "armL_fore",
   "at": [
    -34.5,
    71.7
   ]
  },
  "armL_hand_open": {
   "texture": "aren4_armL_hand_open",
   "size": [
    65,
    85
   ],
   "box": [
    178,
    828,
    325,
    1022
   ],
   "pivot": [
    40.0,
    23.2
   ],
   "parent": "armL_fore",
   "at": [
    -34.5,
    71.7
   ],
   "altOf": "armL_hand"
  },
  "armR_upper": {
   "texture": "aren4_armR_upper",
   "size": [
    61,
    88
   ],
   "box": [
    687,
    587,
    825,
    788
   ],
   "pivot": [
    26.1,
    19.3
   ],
   "parent": "torso",
   "at": [
    93.2,
    -192.2
   ]
  },
  "padR": {
   "texture": "aren4_padR",
   "size": [
    46,
    71
   ],
   "box": [
    687,
    517,
    792,
    679
   ],
   "pivot": [
    26.1,
    50.1
   ],
   "parent": "torso",
   "at": [
    93.2,
    -192.2
   ]
  },
  "armR_fore": {
   "texture": "aren4_armR_fore",
   "size": [
    87,
    88
   ],
   "box": [
    699,
    705,
    897,
    904
   ],
   "pivot": [
    28.4,
    9.4
   ],
   "parent": "armR_upper",
   "at": [
    7.5,
    42.0
   ]
  },
  "armR_hand": {
   "texture": "aren4_armR_hand",
   "size": [
    55,
    64
   ],
   "box": [
    797,
    848,
    921,
    994
   ],
   "pivot": [
    21.3,
    19.6
   ],
   "parent": "armR_fore",
   "at": [
    36.1,
    73.1
   ]
  },
  "armR_hand_open": {
   "texture": "aren4_armR_hand_open",
   "size": [
    59,
    77
   ],
   "box": [
    794,
    848,
    928,
    1022
   ],
   "pivot": [
    22.7,
    19.6
   ],
   "parent": "armR_fore",
   "at": [
    36.1,
    73.1
   ],
   "altOf": "armR_hand"
  },
  "legL_thigh": {
   "texture": "aren4_legL_thigh",
   "size": [
    96,
    112
   ],
   "box": [
    283,
    993,
    501,
    1248
   ],
   "pivot": [
    59.0,
    32.9
   ],
   "parent": "root",
   "at": [
    -55.7,
    -187.1
   ]
  },
  "legL_shin": {
   "texture": "aren4_legL_shin",
   "size": [
    95,
    146
   ],
   "box": [
    284,
    1170,
    499,
    1501
   ],
   "pivot": [
    58.5,
    1.3
   ],
   "parent": "legL_thigh",
   "at": [
    0.0,
    46.3
   ]
  },
  "legR_thigh": {
   "texture": "aren4_legR_thigh",
   "size": [
    88,
    107
   ],
   "box": [
    532,
    999,
    732,
    1243
   ],
   "pivot": [
    52.8,
    30.2
   ],
   "parent": "root",
   "at": [
    47.7,
    -187.1
   ]
  },
  "legR_shin": {
   "texture": "aren4_legR_shin",
   "size": [
    103,
    145
   ],
   "box": [
    570,
    1170,
    804,
    1500
   ],
   "pivot": [
    36.1,
    1.3
   ],
   "parent": "legR_thigh",
   "at": [
    0.0,
    46.3
   ]
  },
  "torso": {
   "texture": "aren4_torso",
   "size": [
    225,
    319
   ],
   "box": [
    287,
    426,
    798,
    1150
   ],
   "pivot": [
    108.9,
    282.4
   ],
   "parent": "root",
   "at": [
    -4.0,
    -187.1
   ]
  },
  "head": {
   "texture": "aren4_head",
   "size": [
    238,
    227
   ],
   "box": [
    266,
    12,
    806,
    529
   ],
   "pivot": [
    118.8,
    201.1
   ],
   "parent": "torso",
   "at": [
    0.7,
    -263.4
   ]
  },
  "head_blink": {
   "texture": "aren4_head_blink",
   "size": [
    238,
    227
   ],
   "box": [
    266,
    11,
    806,
    528
   ],
   "pivot": [
    118.8,
    201.5
   ],
   "parent": "torso",
   "at": [
    0.7,
    -263.4
   ],
   "altOf": "head"
  },
  "head_hurt": {
   "texture": "aren4_head_hurt",
   "size": [
    238,
    229
   ],
   "box": [
    265,
    9,
    807,
    529
   ],
   "pivot": [
    119.2,
    202.4
   ],
   "parent": "torso",
   "at": [
    0.7,
    -263.4
   ],
   "altOf": "head"
  },
  "head_joy": {
   "texture": "aren4_head_joy",
   "size": [
    237,
    227
   ],
   "box": [
    266,
    12,
    805,
    528
   ],
   "pivot": [
    118.8,
    201.1
   ],
   "parent": "torso",
   "at": [
    0.7,
    -263.4
   ],
   "altOf": "head"
  },
  "collar": {
   "texture": "aren4_collar",
   "size": [
    95,
    48
   ],
   "box": [
    454,
    433,
    671,
    543
   ],
   "pivot": [
    36.1,
    15.8
   ],
   "parent": "torso",
   "at": [
    0.7,
    -263.4
   ]
  }
 },
 "lengths": {
  "upper": 44.5,
  "fore": 80.6,
  "thigh": 46.3,
  "shin": 140.8
 },
 "height": 649.9,
 "align": {
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 1,
   "diff": 4.16,
   "diff_best": 3.99,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 0,
   "dy": 1,
   "diff": 11.21,
   "diff_best": 10.9,
   "fixed": false
  },
  "head": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 4.3,
   "diff_best": 4.3,
   "fixed": false
  },
  "head_blink": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 3.24,
   "diff_best": 3.24,
   "fixed": false
  },
  "head_hurt": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 5.09,
   "diff_best": 5.09,
   "fixed": false
  },
  "head_joy": {
   "to": "head",
   "dx": 1,
   "dy": 0,
   "diff": 4.01,
   "diff_best": 3.66,
   "fixed": false
  },
  "open_hands": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 3.71,
   "diff_best": 3.71,
   "fixed": false
  }
 }
};
