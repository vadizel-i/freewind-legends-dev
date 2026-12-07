// Сгенерировано: python tools/cut_hero2.py mira4. Не править руками — перезапустить команду.
export default {
 "id": "mira4",
 "S": 0.44,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "mira4_ref",
  "foot": [
   233.2,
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
   "texture": "mira4_armL_upper",
   "size": [
    75,
    95
   ],
   "box": [
    288,
    562,
    458,
    777
   ],
   "pivot": [
    45.0,
    29.3
   ],
   "parent": "torso",
   "at": [
    -59.6,
    -191.8
   ]
  },
  "padL": {
   "texture": "mira4_padL",
   "size": [
    53,
    67
   ],
   "box": [
    303,
    512,
    424,
    664
   ],
   "pivot": [
    38.4,
    51.3
   ],
   "parent": "torso",
   "at": [
    -59.6,
    -191.8
   ]
  },
  "armL_fore": {
   "texture": "mira4_armL_fore",
   "size": [
    93,
    88
   ],
   "box": [
    225,
    697,
    437,
    896
   ],
   "pivot": [
    58.7,
    3.4
   ],
   "parent": "armL_upper",
   "at": [
    -14.0,
    33.5
   ]
  },
  "armL_hand": {
   "texture": "mira4_armL_hand",
   "size": [
    54,
    63
   ],
   "box": [
    203,
    846,
    326,
    989
   ],
   "pivot": [
    31.2,
    19.3
   ],
   "parent": "armL_fore",
   "at": [
    -37.2,
    81.5
   ]
  },
  "armL_hand_open": {
   "texture": "mira4_armL_hand_open",
   "size": [
    65,
    81
   ],
   "box": [
    174,
    846,
    321,
    1029
   ],
   "pivot": [
    44.0,
    19.3
   ],
   "parent": "armL_fore",
   "at": [
    -37.2,
    81.5
   ],
   "altOf": "armL_hand"
  },
  "armR_upper": {
   "texture": "mira4_armR_upper",
   "size": [
    70,
    84
   ],
   "box": [
    648,
    591,
    806,
    782
   ],
   "pivot": [
    34.1,
    17.8
   ],
   "parent": "torso",
   "at": [
    87.9,
    -190.5
   ]
  },
  "padR": {
   "texture": "mira4_padR",
   "size": [
    68,
    73
   ],
   "box": [
    637,
    512,
    791,
    677
   ],
   "pivot": [
    38.9,
    52.6
   ],
   "parent": "torso",
   "at": [
    87.9,
    -190.5
   ]
  },
  "armR_fore": {
   "texture": "mira4_armR_fore",
   "size": [
    84,
    81
   ],
   "box": [
    677,
    709,
    869,
    892
   ],
   "pivot": [
    29.3,
    4.8
   ],
   "parent": "armR_upper",
   "at": [
    8.0,
    38.9
   ]
  },
  "armR_hand": {
   "texture": "mira4_armR_hand",
   "size": [
    52,
    65
   ],
   "box": [
    771,
    841,
    890,
    989
   ],
   "pivot": [
    21.6,
    19.8
   ],
   "parent": "armR_fore",
   "at": [
    33.7,
    73.1
   ]
  },
  "armR_hand_open": {
   "texture": "mira4_armR_hand_open",
   "size": [
    65,
    82
   ],
   "box": [
    768,
    841,
    915,
    1027
   ],
   "pivot": [
    22.9,
    19.8
   ],
   "parent": "armR_fore",
   "at": [
    33.7,
    73.1
   ],
   "altOf": "armR_hand"
  },
  "legL_thigh": {
   "texture": "mira4_legL_thigh",
   "size": [
    70,
    128
   ],
   "box": [
    344,
    996,
    503,
    1287
   ],
   "pivot": [
    32.8,
    30.1
   ],
   "parent": "root",
   "at": [
    -49.1,
    -188.5
   ]
  },
  "legL_shin": {
   "texture": "mira4_legL_shin",
   "size": [
    86,
    126
   ],
   "box": [
    299,
    1215,
    494,
    1501
   ],
   "pivot": [
    52.6,
    1.3
   ],
   "parent": "legL_thigh",
   "at": [
    0.0,
    67.5
   ]
  },
  "legR_thigh": {
   "texture": "mira4_legR_thigh",
   "size": [
    70,
    128
   ],
   "box": [
    548,
    997,
    708,
    1287
   ],
   "pivot": [
    37.4,
    29.7
   ],
   "parent": "root",
   "at": [
    45.3,
    -188.5
   ]
  },
  "legR_shin": {
   "texture": "mira4_legR_shin",
   "size": [
    91,
    126
   ],
   "box": [
    555,
    1215,
    762,
    1501
   ],
   "pivot": [
    34.3,
    1.3
   ],
   "parent": "legR_thigh",
   "at": [
    0.0,
    67.5
   ]
  },
  "torso": {
   "texture": "mira4_torso",
   "size": [
    217,
    315
   ],
   "box": [
    297,
    429,
    791,
    1144
   ],
   "pivot": [
    100.6,
    279.6
   ],
   "parent": "root",
   "at": [
    -1.9,
    -188.5
   ]
  },
  "head": {
   "texture": "mira4_head",
   "size": [
    276,
    220
   ],
   "box": [
    160,
    26,
    788,
    525
   ],
   "pivot": [
    191.6,
    193.2
   ],
   "parent": "torso",
   "at": [
    30.7,
    -263.8
   ]
  },
  "head_blink": {
   "texture": "mira4_head_blink",
   "size": [
    277,
    220
   ],
   "box": [
    160,
    25,
    789,
    526
   ],
   "pivot": [
    191.6,
    193.6
   ],
   "parent": "torso",
   "at": [
    30.7,
    -263.8
   ],
   "altOf": "head"
  },
  "head_hurt": {
   "texture": "mira4_head_hurt",
   "size": [
    277,
    220
   ],
   "box": [
    160,
    25,
    789,
    526
   ],
   "pivot": [
    191.6,
    193.6
   ],
   "parent": "torso",
   "at": [
    30.7,
    -263.8
   ],
   "altOf": "head"
  },
  "head_joy": {
   "texture": "mira4_head_joy",
   "size": [
    277,
    220
   ],
   "box": [
    160,
    25,
    789,
    526
   ],
   "pivot": [
    191.6,
    193.6
   ],
   "parent": "torso",
   "at": [
    30.7,
    -263.8
   ],
   "altOf": "head"
  },
  "collar": {
   "texture": "mira4_collar",
   "size": [
    98,
    44
   ],
   "box": [
    449,
    438,
    671,
    539
   ],
   "pivot": [
    64.5,
    11.9
   ],
   "parent": "torso",
   "at": [
    30.7,
    -263.8
   ]
  }
 },
 "lengths": {
  "upper": 38.0,
  "fore": 85.0,
  "thigh": 67.5,
  "shin": 121.0
 },
 "height": 644.2,
 "align": {
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 3.35,
   "diff_best": 3.35,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 7.83,
   "diff_best": 7.83,
   "fixed": false
  },
  "head": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 3.14,
   "diff_best": 3.14,
   "fixed": false
  },
  "head_blink": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 1.94,
   "diff_best": 1.94,
   "fixed": false
  },
  "head_hurt": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 2.14,
   "diff_best": 2.14,
   "fixed": false
  },
  "head_joy": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 1.99,
   "diff_best": 1.99,
   "fixed": false
  },
  "open_hands": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 3.08,
   "diff_best": 3.08,
   "fixed": false
  }
 }
};
