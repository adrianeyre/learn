"""Settings for the tests.

hypothesis usually tries different made-up examples on every run, and remembers the ones that failed in a
.hypothesis folder. Here it tries the same examples every time, on every computer, so what you see matches the
Lessons. Take these lines out in your own projects.
"""

from hypothesis import settings

settings.register_profile("learn", derandomize=True, database=None)
settings.load_profile("learn")
