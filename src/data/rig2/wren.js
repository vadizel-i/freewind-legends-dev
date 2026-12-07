// Сгенерировано: python tools/cut_hero2.py wren. Не править руками — перезапустить команду.
export default {
 "id": "wren",
 "S": 0.44,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "wren_ref",
  "foot": [
   234.3,
   652.5
  ]
 },
 "draw": {
  "root": [
   "skirt_back",
   "grimoire",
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
  ]
 },
 "parts": {
  "armL_upper": {
   "texture": "wren_armL_upper",
   "size": [
    89,
    108
   ],
   "box": [
    236,
    528,
    439,
    774
   ],
   "pivot": [
    64.9,
    20.1
   ],
   "parent": "torso",
   "at": [
    -52.1,
    -153.7
   ]
  },
  "padL": {
   "texture": "wren_padL",
   "size": [
    39,
    61
   ],
   "box": [
    296,
    469,
    384,
    607
   ],
   "pivot": [
    38.5,
    46.0
   ],
   "parent": "torso",
   "at": [
    -52.1,
    -153.7
   ]
  },
  "armL_fore": {
   "texture": "wren_armL_fore",
   "size": [
    77,
    102
   ],
   "box": [
    215,
    637,
    390,
    868
   ],
   "pivot": [
    48.0,
    32.4
   ],
   "parent": "armL_upper",
   "at": [
    -26.1,
    60.3
   ]
  },
  "armL_hand": {
   "texture": "wren_armL_hand",
   "size": [
    45,
    53
   ],
   "box": [
    194,
    828,
    296,
    949
   ],
   "pivot": [
    25.7,
    14.2
   ],
   "parent": "armL_fore",
   "at": [
    -31.5,
    65.9
   ]
  },
  "armL_hand_open": {
   "texture": "wren_armL_hand_open",
   "size": [
    54,
    67
   ],
   "box": [
    167,
    828,
    289,
    981
   ],
   "pivot": [
    37.6,
    14.2
   ],
   "parent": "armL_fore",
   "at": [
    -31.5,
    65.9
   ],
   "altOf": "armL_hand"
  },
  "armR_upper": {
   "texture": "wren_armR_upper",
   "size": [
    68,
    98
   ],
   "box": [
    641,
    557,
    796,
    780
   ],
   "pivot": [
    16.8,
    11.0
   ],
   "parent": "torso",
   "at": [
    78.0,
    -150.0
   ]
  },
  "padR": {
   "texture": "wren_padR",
   "size": [
    26,
    56
   ],
   "box": [
    677,
    479,
    737,
    606
   ],
   "pivot": [
    0.9,
    45.4
   ],
   "parent": "torso",
   "at": [
    78.0,
    -150.0
   ]
  },
  "armR_fore": {
   "texture": "wren_armR_fore",
   "size": [
    70,
    94
   ],
   "box": [
    672,
    656,
    830,
    869
   ],
   "pivot": [
    24.3,
    24.5
   ],
   "parent": "armR_upper",
   "at": [
    21.2,
    57.0
   ]
  },
  "armR_hand": {
   "texture": "wren_armR_hand",
   "size": [
    42,
    53
   ],
   "box": [
    761,
    830,
    856,
    950
   ],
   "pivot": [
    15.6,
    13.9
   ],
   "parent": "armR_fore",
   "at": [
    30.5,
    66.0
   ]
  },
  "armR_hand_open": {
   "texture": "wren_armR_hand_open",
   "size": [
    54,
    66
   ],
   "box": [
    761,
    830,
    884,
    981
   ],
   "pivot": [
    15.6,
    13.9
   ],
   "parent": "armR_fore",
   "at": [
    30.5,
    66.0
   ],
   "altOf": "armR_hand"
  },
  "legL_thigh": {
   "texture": "wren_legL_thigh",
   "size": [
    73,
    165
   ],
   "box": [
    346,
    870,
    513,
    1244
   ],
   "pivot": [
    24.4,
    23.3
   ],
   "parent": "root",
   "at": [
    -57.6,
    -246.4
   ]
  },
  "legL_shin": {
   "texture": "wren_legL_shin",
   "size": [
    56,
    134
   ],
   "box": [
    333,
    1187,
    460,
    1491
   ],
   "pivot": [
    30.1,
    1.3
   ],
   "parent": "legL_thigh",
   "at": [
    0.0,
    117.5
   ]
  },
  "legR_thigh": {
   "texture": "wren_legR_thigh",
   "size": [
    84,
    167
   ],
   "box": [
    507,
    872,
    697,
    1252
   ],
   "pivot": [
    41.8,
    22.4
   ],
   "parent": "root",
   "at": [
    30.6,
    -246.4
   ]
  },
  "legR_shin": {
   "texture": "wren_legR_shin",
   "size": [
    81,
    128
   ],
   "box": [
    546,
    1197,
    729,
    1487
   ],
   "pivot": [
    24.6,
    1.3
   ],
   "parent": "legR_thigh",
   "at": [
    0.0,
    121.9
   ]
  },
  "skirt_back": {
   "texture": "wren_skirt_back",
   "size": [
    160,
    44
   ],
   "box": [
    341,
    949,
    705,
    1049
   ],
   "pivot": [
    70.7,
    -11.4
   ],
   "parent": "root",
   "at": [
    -13.5,
    -246.4
   ]
  },
  "torso": {
   "texture": "wren_torso",
   "size": [
    202,
    332
   ],
   "box": [
    287,
    370,
    746,
    1124
   ],
   "pivot": [
    94.5,
    243.3
   ],
   "parent": "root",
   "at": [
    -13.5,
    -246.4
   ]
  },
  "head": {
   "texture": "wren_head",
   "size": [
    200,
    203
   ],
   "box": [
    279,
    29,
    733,
    491
   ],
   "pivot": [
    134.9,
    180.8
   ],
   "parent": "torso",
   "at": [
    36.8,
    -212.5
   ]
  },
  "head_blink": {
   "texture": "wren_head_blink",
   "size": [
    200,
    204
   ],
   "box": [
    279,
    29,
    733,
    492
   ],
   "pivot": [
    134.9,
    180.8
   ],
   "parent": "torso",
   "at": [
    36.8,
    -212.5
   ],
   "altOf": "head"
  },
  "head_hurt": {
   "texture": "wren_head_hurt",
   "size": [
    200,
    204
   ],
   "box": [
    279,
    29,
    733,
    492
   ],
   "pivot": [
    134.9,
    180.8
   ],
   "parent": "torso",
   "at": [
    36.8,
    -212.5
   ],
   "altOf": "head"
  },
  "head_joy": {
   "texture": "wren_head_joy",
   "size": [
    200,
    204
   ],
   "box": [
    279,
    29,
    733,
    492
   ],
   "pivot": [
    134.9,
    180.8
   ],
   "parent": "torso",
   "at": [
    36.8,
    -212.5
   ],
   "altOf": "head"
  },
  "collar": {
   "texture": "wren_collar",
   "size": [
    112,
    43
   ],
   "box": [
    451,
    408,
    705,
    505
   ],
   "pivot": [
    59.2,
    14.1
   ],
   "parent": "torso",
   "at": [
    36.8,
    -212.5
   ]
  },
  "grimoire": {
   "texture": "wren_grimoire",
   "size": [
    103,
    114
   ],
   "box": [
    757,
    416,
    992,
    675
   ],
   "pivot": [
    51.8,
    57.0
   ],
   "parent": "root",
   "at": [
    150.7,
    -412.7
   ]
  },
  "grimoire_open": {
   "texture": "wren_grimoire_open",
   "size": [
    151,
    107
   ],
   "box": [
    703,
    438,
    1047,
    681
   ],
   "pivot": [
    75.6,
    47.3
   ],
   "parent": "root",
   "at": [
    150.7,
    -412.7
   ],
   "altOf": "grimoire"
  }
 },
 "lengths": {
  "upper": 63.2,
  "fore": 72.8,
  "thigh": 119.7,
  "shin": 126.7
 },
 "height": 638.4,
 "align": {
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.4,
   "diff_best": 1.4,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 3.31,
   "diff_best": 3.31,
   "fixed": false
  },
  "head": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.54,
   "diff_best": 1.54,
   "fixed": false
  },
  "head_blink": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 0.78,
   "diff_best": 0.78,
   "fixed": false
  },
  "head_hurt": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 0.96,
   "diff_best": 0.96,
   "fixed": false
  },
  "head_joy": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 0.96,
   "diff_best": 0.96,
   "fixed": false
  },
  "open_hands": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.5,
   "diff_best": 1.5,
   "fixed": false
  }
 }
};
