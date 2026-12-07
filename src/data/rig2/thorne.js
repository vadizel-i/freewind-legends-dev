// Сгенерировано: python tools/cut_hero2.py thorne. Не править руками — перезапустить команду.
export default {
 "id": "thorne",
 "S": 0.44,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "thorne_ref",
  "foot": [
   226.2,
   657.4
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
  ],
  "armR_hand": [
   "bow",
   "self"
  ]
 },
 "parts": {
  "armL_upper": {
   "texture": "thorne_armL_upper",
   "size": [
    91,
    113
   ],
   "box": [
    182,
    521,
    388,
    777
   ],
   "pivot": [
    52.4,
    40.5
   ],
   "parent": "torso",
   "at": [
    -88.5,
    -197.1
   ]
  },
  "padL": {
   "texture": "thorne_padL",
   "size": [
    78,
    84
   ],
   "box": [
    167,
    475,
    344,
    667
   ],
   "pivot": [
    59.0,
    60.7
   ],
   "parent": "torso",
   "at": [
    -88.5,
    -197.1
   ]
  },
  "armL_fore": {
   "texture": "thorne_armL_fore",
   "size": [
    103,
    104
   ],
   "box": [
    136,
    679,
    369,
    915
   ],
   "pivot": [
    59.4,
    3.8
   ],
   "parent": "armL_upper",
   "at": [
    -13.2,
    32.9
   ]
  },
  "armL_hand": {
   "texture": "thorne_armL_hand",
   "size": [
    62,
    75
   ],
   "box": [
    132,
    853,
    272,
    1023
   ],
   "pivot": [
    29.7,
    25.0
   ],
   "parent": "armL_fore",
   "at": [
    -31.5,
    97.7
   ]
  },
  "armL_hand_open": {
   "texture": "thorne_armL_hand_open",
   "size": [
    75,
    90
   ],
   "box": [
    88,
    853,
    258,
    1058
   ],
   "pivot": [
    49.1,
    25.0
   ],
   "parent": "armL_fore",
   "at": [
    -31.5,
    97.7
   ],
   "altOf": "armL_hand"
  },
  "armR_upper": {
   "texture": "thorne_armR_upper",
   "size": [
    54,
    72
   ],
   "box": [
    699,
    574,
    822,
    738
   ],
   "pivot": [
    16.6,
    16.9
   ],
   "parent": "torso",
   "at": [
    103.2,
    -197.4
   ]
  },
  "padR": {
   "texture": "thorne_padR",
   "size": [
    65,
    85
   ],
   "box": [
    697,
    475,
    845,
    669
   ],
   "pivot": [
    17.5,
    60.5
   ],
   "parent": "torso",
   "at": [
    103.2,
    -197.4
   ]
  },
  "armR_fore": {
   "texture": "thorne_armR_fore",
   "size": [
    90,
    103
   ],
   "box": [
    682,
    678,
    887,
    913
   ],
   "pivot": [
    37.8,
    1.4
   ],
   "parent": "armR_upper",
   "at": [
    13.7,
    30.2
   ]
  },
  "armR_hand": {
   "texture": "thorne_armR_hand",
   "size": [
    58,
    74
   ],
   "box": [
    767,
    856,
    898,
    1024
   ],
   "pivot": [
    26.8,
    22.7
   ],
   "parent": "armR_fore",
   "at": [
    26.4,
    99.7
   ]
  },
  "armR_hand_open": {
   "texture": "thorne_armR_hand_open",
   "size": [
    72,
    88
   ],
   "box": [
    772,
    856,
    936,
    1057
   ],
   "pivot": [
    24.6,
    22.7
   ],
   "parent": "armR_fore",
   "at": [
    26.4,
    99.7
   ],
   "altOf": "armR_hand"
  },
  "legL_thigh": {
   "texture": "thorne_legL_thigh",
   "size": [
    98,
    128
   ],
   "box": [
    258,
    971,
    480,
    1261
   ],
   "pivot": [
    49.3,
    39.6
   ],
   "parent": "root",
   "at": [
    -63.4,
    -190.5
   ]
  },
  "legL_shin": {
   "texture": "thorne_legL_shin",
   "size": [
    97,
    147
   ],
   "box": [
    255,
    1167,
    476,
    1502
   ],
   "pivot": [
    50.6,
    1.3
   ],
   "parent": "legL_thigh",
   "at": [
    0.0,
    48.0
   ]
  },
  "legR_thigh": {
   "texture": "thorne_legR_thigh",
   "size": [
    94,
    126
   ],
   "box": [
    532,
    976,
    746,
    1263
   ],
   "pivot": [
    45.1,
    37.4
   ],
   "parent": "root",
   "at": [
    53.0,
    -190.5
   ]
  },
  "legR_shin": {
   "texture": "thorne_legR_shin",
   "size": [
    114,
    144
   ],
   "box": [
    515,
    1173,
    774,
    1501
   ],
   "pivot": [
    52.6,
    1.9
   ],
   "parent": "legR_thigh",
   "at": [
    0.0,
    51.2
   ]
  },
  "torso": {
   "texture": "thorne_torso",
   "size": [
    300,
    347
   ],
   "box": [
    163,
    355,
    845,
    1143
   ],
   "pivot": [
    149.3,
    310.6
   ],
   "parent": "root",
   "at": [
    -5.2,
    -190.5
   ]
  },
  "head": {
   "texture": "thorne_head",
   "size": [
    216,
    228
   ],
   "box": [
    239,
    43,
    730,
    562
   ],
   "pivot": [
    144.1,
    206.8
   ],
   "parent": "torso",
   "at": [
    28.3,
    -241.1
   ]
  },
  "head_blink": {
   "texture": "thorne_head_blink",
   "size": [
    216,
    229
   ],
   "box": [
    239,
    42,
    730,
    562
   ],
   "pivot": [
    144.1,
    207.2
   ],
   "parent": "torso",
   "at": [
    28.3,
    -241.1
   ],
   "altOf": "head"
  },
  "head_hurt": {
   "texture": "thorne_head_hurt",
   "size": [
    216,
    229
   ],
   "box": [
    239,
    42,
    730,
    562
   ],
   "pivot": [
    144.1,
    207.2
   ],
   "parent": "torso",
   "at": [
    28.3,
    -241.1
   ],
   "altOf": "head"
  },
  "head_joy": {
   "texture": "thorne_head_joy",
   "size": [
    216,
    229
   ],
   "box": [
    239,
    42,
    730,
    562
   ],
   "pivot": [
    144.1,
    207.2
   ],
   "parent": "torso",
   "at": [
    28.3,
    -241.1
   ],
   "altOf": "head"
  },
  "collar": {
   "texture": "thorne_collar",
   "size": [
    95,
    34
   ],
   "box": [
    459,
    498,
    674,
    576
   ],
   "pivot": [
    47.3,
    6.6
   ],
   "parent": "torso",
   "at": [
    28.3,
    -241.1
   ]
  },
  "bow": {
   "texture": "thorne_bow",
   "size": [
    100,
    441
   ],
   "box": [
    753,
    462,
    980,
    1464
   ],
   "pivot": [
    34.8,
    218.2
   ],
   "parent": "armR_hand",
   "at": [
    1.8,
    22.1
   ],
   "tips": [
    [
     17.5,
     6.0
    ],
    [
     17.5,
     434.4
    ]
   ]
  },
  "bow_alt": {
   "texture": "thorne_bow_alt",
   "size": [
    120,
    441
   ],
   "box": [
    718,
    454,
    991,
    1456
   ],
   "pivot": [
    50.2,
    221.8
   ],
   "parent": "armR_hand",
   "at": [
    1.8,
    22.1
   ],
   "altOf": "bow",
   "tips": [
    [
     22.3,
     6.2
    ],
    [
     31.0,
     434.1
    ]
   ]
  }
 },
 "lengths": {
  "upper": 34.3,
  "fore": 102.9,
  "thigh": 49.6,
  "shin": 140.9
 },
 "height": 636.7,
 "align": {
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 1.91,
   "diff_best": 1.91,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 6.01,
   "diff_best": 6.01,
   "fixed": false
  },
  "head": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 5.59,
   "diff_best": 5.59,
   "fixed": false
  },
  "head_blink": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 4.72,
   "diff_best": 4.72,
   "fixed": false
  },
  "head_hurt": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 7.09,
   "diff_best": 7.09,
   "fixed": false
  },
  "head_joy": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 5.89,
   "diff_best": 5.89,
   "fixed": false
  },
  "open_hands": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 3.63,
   "diff_best": 3.63,
   "fixed": false
  }
 }
};
