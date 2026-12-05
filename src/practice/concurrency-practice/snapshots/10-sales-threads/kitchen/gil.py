"""python -m kitchen.gil: which Python is this, and does it have a GIL?"""

import os
import platform
import sys
import sysconfig


def main() -> None:
    free_threaded_build = bool(sysconfig.get_config_var("Py_GIL_DISABLED"))
    # sys._is_gil_enabled() only exists from Python 3.13. Before that, every Python had a GIL.
    gil_enabled = sys._is_gil_enabled() if hasattr(sys, "_is_gil_enabled") else True
    print(f"Python {platform.python_version()}")
    print(f"Free-threaded build: {'yes' if free_threaded_build else 'no'}")
    print(f"GIL enabled: {'yes' if gil_enabled else 'no'}")
    print(f"CPU cores: {os.cpu_count()}")


if __name__ == "__main__":
    main()
