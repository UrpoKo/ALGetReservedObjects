# Change Log

All notable changes to the "getreservedobjects" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

# Releases

* 1.2.0.  COMPATIBILITY AND SECURITY UPDATE - recommended for all users
          Security: csv fields that hold ; , tab or " are now quoted, and values that Excel would run as formulas
                    (starting with = + - @) get a leading ', so a crafted app.json, file or
                    object name can no longer inject formulas or extra columns into ReservedObjects.csv
          Security: development dependencies updated or removed; npm audit reports 0 vulnerabilities
          Compatibility: files are read through VS Code, so Mac, Linux and remote workspaces
                         (WSL, SSH, containers) are supported, not only Windows
          Compatibility: DotNet objects are found also in files with LF line endings
          Performance: files are read in parallel; a 9000-file workspace went from about 6 minutes to 1 minute
          Progress is shown in a notification while the files are read
          New setting getreservedobjects.csvSeparator: semicolon (default), comma or tab
          The csv is written with a UTF-8 byte order mark, so Excel shows letters like ä and ö correctly
          Note: the csv shows object names without AL quotes (My Table instead of "My Table")
          Csv: objects that implement interfaces get Action 'implements' and the interfaces in the Extends column
          ReservedObjectsByObjectType.txt shows an object found many times once, with (xN) after it
          Text files show every object name in one pair of double quotes, whether or not the .al file quotes it
          Fixed several objects in one file being merged into one line
          Fixed DotNet rows in csv (object type and file name columns)
          Fixed files after a nested app folder being listed under that app
          Fixed missing line breaks in ReservedObjectsByExtension.txt
          Objects inside /* */ comments are no longer counted
          Lines without a valid object number are left out of the license summary
          A broken app.json gives a warning instead of stopping the run
          Old result files are now removed before a new run
* 1.1.3.  Fixed issue with single project not getting app info to csv
          Added object type DotNet
          Performance improvements
* 1.1.2.  Fixed minor sorting/duplicate issue with license summary
* 1.1.1.  Copied changelog to README.md for easier access
* 1.1.0.  Added PermissionSets, PermissionsetExtensions and Interfaces to recognized object types
          Added unrecognized files to summary.
          Added object ranges for easier license assignations
          Code cleanup
* 1.0.0.  Added Profile and ControlAddin to ReservedObjectType document statistics. Added Visualization category and tags
* 0.0.5.  Added object types ControlAddin and Profile
* 0.0.4.  Documentation adjustments
* 0.0.3.  Fix documentation, added error messages, added .csv output, added extension name to ReservedObjectsByExtension.txt
* 0.0.2.  Added instructions and changed displayname from "GetReservedObjects" to "AL GetReservedObjects"
* 0.0.1.  Initial publish
