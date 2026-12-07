// Сгенерировано: python tools/cut_hero2.py naia5. Не править руками — перезапустить команду.
export default {
 "id": "naia5",
 "S": 0.44,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "naia5_ref",
  "foot": [
   227.5,
   638.9
  ]
 },
 "draw": {
  "root": [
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
  "armR_hand": [
   "staff",
   "self"
  ]
 },
 "parts": {
  "armL_upper": {
   "texture": "naia5_armL_upper",
   "size": [
    99,
    122
   ],
   "box": [
    236,
    588,
    460,
    866
   ],
   "pivot": [
    68.9,
    29.6
   ],
   "parent": "torso",
   "at": [
    -67.1,
    -57.5
   ]
  },
  "padL": {
   "texture": "naia5_padL",
   "size": [
    59,
    63
   ],
   "box": [
    319,
    535,
    454,
    678
   ],
   "pivot": [
    32.3,
    52.9
   ],
   "parent": "torso",
   "at": [
    -67.1,
    -57.5
   ]
  },
  "armL_fore": {
   "texture": "naia5_armL_fore",
   "size": [
    70,
    67
   ],
   "box": [
    227,
    746,
    385,
    899
   ],
   "pivot": [
    43.3,
    27.4
   ],
   "parent": "armL_upper",
   "at": [
    -29.5,
    67.3
   ]
  },
  "armL_hand": {
   "texture": "naia5_armL_hand",
   "size": [
    53,
    62
   ],
   "box": [
    212,
    833,
    332,
    975
   ],
   "pivot": [
    29.3,
    21.5
   ],
   "parent": "armL_fore",
   "at": [
    -20.6,
    32.4
   ]
  },
  "armL_hand_open": {
   "texture": "naia5_armL_hand_open",
   "size": [
    55,
    73
   ],
   "box": [
    207,
    833,
    332,
    998
   ],
   "pivot": [
    31.5,
    21.5
   ],
   "parent": "armL_fore",
   "at": [
    -20.6,
    32.4
   ],
   "altOf": "armL_hand"
  },
  "armR_upper": {
   "texture": "naia5_armR_upper",
   "size": [
    79,
    111
   ],
   "box": [
    629,
    613,
    808,
    865
   ],
   "pivot": [
    20.2,
    19.1
   ],
   "parent": "torso",
   "at": [
    57.2,
    -57.0
   ]
  },
  "padR": {
   "texture": "naia5_padR",
   "size": [
    40,
    69
   ],
   "box": [
    637,
    540,
    728,
    697
   ],
   "pivot": [
    16.7,
    51.2
   ],
   "parent": "torso",
   "at": [
    57.2,
    -57.0
   ]
  },
  "armR_fore": {
   "texture": "naia5_armR_fore",
   "size": [
    56,
    66
   ],
   "box": [
    686,
    759,
    814,
    908
   ],
   "pivot": [
    21.0,
    21.8
   ],
   "parent": "armR_upper",
   "at": [
    25.9,
    66.9
   ]
  },
  "armR_hand": {
   "texture": "naia5_armR_hand",
   "size": [
    44,
    51
   ],
   "box": [
    748,
    860,
    849,
    975
   ],
   "pivot": [
    16.9,
    15.8
   ],
   "parent": "armR_fore",
   "at": [
    23.2,
    38.4
   ]
  },
  "armR_hand_open": {
   "texture": "naia5_armR_hand_open",
   "size": [
    48,
    60
   ],
   "box": [
    746,
    860,
    854,
    996
   ],
   "pivot": [
    17.8,
    15.8
   ],
   "parent": "armR_fore",
   "at": [
    23.2,
    38.4
   ],
   "altOf": "armR_hand"
  },
  "legL_thigh": {
   "texture": "naia5_legL_thigh",
   "size": [
    42,
    125
   ],
   "box": [
    346,
    1013,
    441,
    1298
   ],
   "pivot": [
    20.7,
    20.7
   ],
   "parent": "root",
   "at": [
    -54.6,
    -172.5
   ]
  },
  "legL_shin": {
   "texture": "naia5_legL_shin",
   "size": [
    66,
    116
   ],
   "box": [
    303,
    1195,
    452,
    1459
   ],
   "pivot": [
    39.6,
    24.2
   ],
   "parent": "legL_thigh",
   "at": [
    0.0,
    83.6
   ]
  },
  "legR_thigh": {
   "texture": "naia5_legR_thigh",
   "size": [
    40,
    123
   ],
   "box": [
    585,
    1016,
    675,
    1295
   ],
   "pivot": [
    19.6,
    19.4
   ],
   "parent": "root",
   "at": [
    49.5,
    -172.5
   ]
  },
  "legR_shin": {
   "texture": "naia5_legR_shin",
   "size": [
    73,
    115
   ],
   "box": [
    568,
    1198,
    733,
    1459
   ],
   "pivot": [
    27.1,
    22.9
   ],
   "parent": "legR_thigh",
   "at": [
    0.0,
    83.6
   ]
  },
  "skirt": {
   "texture": "naia5_skirt",
   "size": [
    272,
    275
   ],
   "box": [
    204,
    742,
    822,
    1366
   ],
   "pivot": [
    150.0,
    19.3
   ],
   "parent": "root",
   "at": [
    12.3,
    -293.1
   ]
  },
  "torso": {
   "texture": "naia5_torso",
   "size": [
    182,
    129
   ],
   "box": [
    314,
    496,
    728,
    790
   ],
   "pivot": [
    101.6,
    127.6
   ],
   "parent": "root",
   "at": [
    12.3,
    -293.1
   ]
  },
  "head": {
   "texture": "naia5_head",
   "size": [
    283,
    250
   ],
   "box": [
    135,
    74,
    779,
    642
   ],
   "pivot": [
    206.1,
    209.9
   ],
   "parent": "torso",
   "at": [
    25.7,
    -103.4
   ]
  },
  "head_blink": {
   "texture": "naia5_head_blink",
   "size": [
    283,
    250
   ],
   "box": [
    135,
    73,
    779,
    642
   ],
   "pivot": [
    206.1,
    210.3
   ],
   "parent": "torso",
   "at": [
    25.7,
    -103.4
   ],
   "altOf": "head"
  },
  "head_hurt": {
   "texture": "naia5_head_hurt",
   "size": [
    283,
    250
   ],
   "box": [
    135,
    73,
    779,
    642
   ],
   "pivot": [
    206.1,
    210.3
   ],
   "parent": "torso",
   "at": [
    25.7,
    -103.4
   ],
   "altOf": "head"
  },
  "head_joy": {
   "texture": "naia5_head_joy",
   "size": [
    283,
    250
   ],
   "box": [
    135,
    73,
    779,
    642
   ],
   "pivot": [
    206.1,
    210.3
   ],
   "parent": "torso",
   "at": [
    25.7,
    -103.4
   ],
   "altOf": "head"
  },
  "collar": {
   "texture": "naia5_collar",
   "size": [
    103,
    70
   ],
   "box": [
    382,
    498,
    616,
    656
   ],
   "pivot": [
    97.5,
    23.3
   ],
   "parent": "torso",
   "at": [
    25.7,
    -103.4
   ]
  },
  "hair_back": {
   "texture": "naia5_hair_back",
   "size": [
    268,
    352
   ],
   "box": [
    76,
    136,
    686,
    937
   ],
   "pivot": [
    232.1,
    182.6
   ],
   "parent": "root",
   "at": [
    38.1,
    -396.4
   ]
  },
  "staff": {
   "texture": "naia5_staff",
   "size": [
    114,
    503
   ],
   "box": [
    724,
    303,
    982,
    1447
   ],
   "pivot": [
    32.1,
    275.9
   ],
   "parent": "armR_hand",
   "at": [
    4.6,
    15.0
   ]
  }
 },
 "lengths": {
  "upper": 72.6,
  "fore": 41.7,
  "thigh": 83.6,
  "shin": 88.9
 },
 "height": 605.0,
 "align": {
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.39,
   "diff_best": 1.39,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 19.02,
   "diff_best": 19.02,
   "fixed": false
  },
  "head": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.46,
   "diff_best": 1.46,
   "fixed": false
  },
  "head_blink": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 0.64,
   "diff_best": 0.64,
   "fixed": false
  },
  "head_hurt": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 1.05,
   "diff_best": 1.05,
   "fixed": false
  },
  "head_joy": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 0.89,
   "diff_best": 0.89,
   "fixed": false
  },
  "open_hands": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.6,
   "diff_best": 1.6,
   "fixed": false
  },
  "hair_back": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.95,
   "diff_best": 1.95,
   "fixed": false
  }
 }
};
