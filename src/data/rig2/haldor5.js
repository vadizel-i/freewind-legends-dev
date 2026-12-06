// Сгенерировано: python tools/cut_hero2.py haldor5. Не править руками — перезапустить команду.
export default {
 "id": "haldor5",
 "S": 0.44,
 "dir": "assets/rig2_test/",
 "ref": {
  "texture": "haldor5_ref",
  "foot": [
   231.0,
   657.4
  ]
 },
 "draw": {
  "root": [
   "cape",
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
   "self",
   "shield"
  ],
  "armL_fore": [
   "armL_hand",
   "self"
  ]
 },
 "parts": {
  "armL_upper": {
   "texture": "haldor5_armL_upper",
   "size": [
    79,
    103
   ],
   "box": [
    177,
    600,
    357,
    834
   ],
   "pivot": [
    40.9,
    23.3
   ],
   "parent": "torso",
   "at": [
    -108.6,
    -175.0
   ]
  },
  "padL": {
   "texture": "haldor5_padL",
   "size": [
    71,
    80
   ],
   "box": [
    183,
    521,
    344,
    703
   ],
   "pivot": [
    38.3,
    58.0
   ],
   "parent": "torso",
   "at": [
    -108.6,
    -175.0
   ]
  },
  "armL_fore": {
   "texture": "haldor5_armL_fore",
   "size": [
    82,
    72
   ],
   "box": [
    141,
    744,
    328,
    908
   ],
   "pivot": [
    47.5,
    7.4
   ],
   "parent": "armL_upper",
   "at": [
    -9.3,
    47.5
   ]
  },
  "armL_hand": {
   "texture": "haldor5_armL_hand",
   "size": [
    65,
    82
   ],
   "box": [
    132,
    834,
    280,
    1021
   ],
   "pivot": [
    34.1,
    27.6
   ],
   "parent": "armL_fore",
   "at": [
    -17.4,
    59.9
   ]
  },
  "armR_upper": {
   "texture": "haldor5_armR_upper",
   "size": [
    73,
    107
   ],
   "box": [
    697,
    610,
    863,
    853
   ],
   "pivot": [
    27.6,
    19.1
   ],
   "parent": "torso",
   "at": [
    106.9,
    -174.7
   ]
  },
  "padR": {
   "texture": "haldor5_padR",
   "size": [
    56,
    80
   ],
   "box": [
    712,
    521,
    839,
    703
   ],
   "pivot": [
    21.0,
    58.3
   ],
   "parent": "torso",
   "at": [
    106.9,
    -174.7
   ]
  },
  "armR_fore": {
   "texture": "haldor5_armR_fore",
   "size": [
    83,
    68
   ],
   "box": [
    718,
    751,
    907,
    905
   ],
   "pivot": [
    32.3,
    13.4
   ],
   "parent": "armR_upper",
   "at": [
    14.0,
    56.3
   ]
  },
  "armR_hand": {
   "texture": "haldor5_armR_hand",
   "size": [
    63,
    78
   ],
   "box": [
    778,
    841,
    922,
    1019
   ],
   "pivot": [
    28.2,
    26.0
   ],
   "parent": "armR_fore",
   "at": [
    22.2,
    52.2
   ]
  },
  "legL_thigh": {
   "texture": "haldor5_legL_thigh",
   "size": [
    91,
    128
   ],
   "box": [
    302,
    967,
    508,
    1259
   ],
   "pivot": [
    39.6,
    36.7
   ],
   "parent": "root",
   "at": [
    -58.5,
    -195.1
   ]
  },
  "legL_shin": {
   "texture": "haldor5_legL_shin",
   "size": [
    103,
    147
   ],
   "box": [
    255,
    1168,
    488,
    1502
   ],
   "pivot": [
    60.3,
    3.0
   ],
   "parent": "legL_thigh",
   "at": [
    0.0,
    54.7
   ]
  },
  "legR_thigh": {
   "texture": "haldor5_legR_thigh",
   "size": [
    82,
    121
   ],
   "box": [
    543,
    976,
    730,
    1250
   ],
   "pivot": [
    43.3,
    32.8
   ],
   "parent": "root",
   "at": [
    51.3,
    -195.1
   ]
  },
  "legR_shin": {
   "texture": "haldor5_legR_shin",
   "size": [
    110,
    146
   ],
   "box": [
    545,
    1169,
    796,
    1501
   ],
   "pivot": [
    42.5,
    2.4
   ],
   "parent": "legR_thigh",
   "at": [
    0.0,
    54.6
   ]
  },
  "torso": {
   "texture": "haldor5_torso",
   "size": [
    289,
    313
   ],
   "box": [
    183,
    420,
    839,
    1131
   ],
   "pivot": [
    146.8,
    277.4
   ],
   "parent": "root",
   "at": [
    -3.6,
    -195.1
   ]
  },
  "head": {
   "texture": "haldor5_head",
   "size": [
    245,
    237
   ],
   "box": [
    222,
    26,
    778,
    565
   ],
   "pivot": [
    140.8,
    209.9
   ],
   "parent": "torso",
   "at": [
    11.1,
    -240.9
   ]
  },
  "head_blink": {
   "texture": "haldor5_head_blink",
   "size": [
    245,
    238
   ],
   "box": [
    222,
    25,
    779,
    566
   ],
   "pivot": [
    140.8,
    210.3
   ],
   "parent": "torso",
   "at": [
    11.1,
    -240.9
   ],
   "altOf": "head"
  },
  "head_hurt": {
   "texture": "haldor5_head_hurt",
   "size": [
    245,
    238
   ],
   "box": [
    222,
    25,
    779,
    566
   ],
   "pivot": [
    140.8,
    210.3
   ],
   "parent": "torso",
   "at": [
    11.1,
    -240.9
   ],
   "altOf": "head"
  },
  "head_joy": {
   "texture": "haldor5_head_joy",
   "size": [
    245,
    238
   ],
   "box": [
    222,
    25,
    779,
    566
   ],
   "pivot": [
    140.8,
    210.3
   ],
   "parent": "torso",
   "at": [
    11.1,
    -240.9
   ],
   "altOf": "head"
  },
  "collar": {
   "texture": "haldor5_collar",
   "size": [
    107,
    40
   ],
   "box": [
    436,
    488,
    680,
    579
   ],
   "pivot": [
    46.6,
    6.6
   ],
   "parent": "torso",
   "at": [
    11.1,
    -240.9
   ]
  },
  "shield": {
   "texture": "haldor5_shield",
   "size": [
    119,
    148
   ],
   "box": [
    737,
    674,
    1007,
    1010
   ],
   "pivot": [
    59.4,
    73.9
   ],
   "parent": "armR_fore",
   "at": [
    35.4,
    26.7
   ]
  },
  "cape": {
   "texture": "haldor5_cape",
   "size": [
    409,
    349
   ],
   "box": [
    38,
    446,
    967,
    1240
   ],
   "pivot": [
    210.6,
    266.0
   ],
   "parent": "root",
   "at": [
    -3.6,
    -195.1
   ]
  }
 },
 "lengths": {
  "upper": 53.2,
  "fore": 59.5,
  "thigh": 54.6,
  "shin": 140.5
 },
 "height": 644.6,
 "align": {
  "noarms": {
   "to": "pose",
   "dx": 0,
   "dy": 0,
   "diff": 2.71,
   "diff_best": 2.71,
   "fixed": false
  },
  "torso": {
   "to": "pose",
   "dx": 1,
   "dy": 0,
   "diff": 5.12,
   "diff_best": 5.09,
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
   "diff": 1.61,
   "diff_best": 1.61,
   "fixed": false
  },
  "head_hurt": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 3.74,
   "diff_best": 3.74,
   "fixed": false
  },
  "head_joy": {
   "to": "head",
   "dx": 0,
   "dy": 0,
   "diff": 1.6,
   "diff_best": 1.6,
   "fixed": false
  }
 }
};
